"""
FastAPI backend for obesity prediction model.
Exposes /predict endpoint for frontend integration.
"""

import os
import re
import requests
os.environ["TOKENIZERS_PARALLELISM"] = "false"
import openai
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
import torch
import json
from typing import List, Union
from collections import Counter as _Counter


class PredictRequest(BaseModel):
    age: int
    sex: str
    height: float
    weight: float
    activity: str
    diet: str
    smoking: str
    comorbidities: str

class PredictResponse(BaseModel):
    classification: str
    explanation: str
    recommendation: Union[str, List[str]]
    bmi: float

MODEL_NAME = "owais03/voting-based-obsese-d-p-t5-model-v2"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSeq2SeqLM.from_pretrained(MODEL_NAME)
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model.to(device)
model.eval()

FASTAPI_DEBUG_OUTPUTS = os.environ.get('FASTAPI_DEBUG_OUTPUTS', 'false').lower() in ('1','true','yes')

app = FastAPI(title="RuFAT Model Microservice")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def vote_on_predictions(generated_outputs):
    """
    Robustly extract JSON-like predictions from model outputs, tolerate messy text,
    and perform majority voting on 'classification'. Returns (classification, explanation, recommendations)
    where recommendations is a list when available.
    """
    def extract_json_substrings(s: str):
        """Return list of balanced {...} substrings found in s (handles concatenated JSON)."""
        substrs = []
        stack = 0
        start = None
        for i, ch in enumerate(s):
            if ch == '{':
                if stack == 0:
                    start = i
                stack += 1
            elif ch == '}' and stack > 0:
                stack -= 1
                if stack == 0 and start is not None:
                    substrs.append(s[start:i+1])
                    start = None
        return substrs

    def try_parse_json(text: str):
        """Try multiple tolerant parses for a JSON-like string."""
        if not isinstance(text, str) or not text:
            return None
        # Normalize smart quotes and stray control chars
        t = text.replace('\u201c', '"').replace('\u201d', '"').replace('\u2018', "'").replace('\u2019', "'").strip()
        # Quick attempt
        try:
            return json.loads(t)
        except Exception:
            pass
        # If uses single quotes for JSON-like content, try replacing only where appropriate:
        if "'" in t and '"' not in t:
            try:
                cand = t.replace("'", '"')
                return json.loads(cand)
            except Exception:
                pass
        # Last-ditch: remove trailing/leading text and attempt again by extracting first {...}
        try:
            start = t.find('{')
            end = t.rfind('}')
            if start != -1 and end != -1 and end > start:
                sub = t[start:end+1]
                try:
                    return json.loads(sub)
                except Exception:
                    # try replace single->double inside sub
                    try:
                        return json.loads(sub.replace("'", '"'))
                    except Exception:
                        return None
        except Exception:
            return None
        return None

    def regex_extract_fields(s: str):
        """Extract classification/explanation/recommendations using regex heuristics."""
        out = {}
        try:
            # classification
            m = re.search(r'["\']?classification["\']?\s*[:=]\s*["\']?([a-zA-Z\- ]{2,40})["\']?', s, re.I)
            if m:
                out['classification'] = m.group(1).strip()
            # explanation (grab up to 200 chars after key)
            m = re.search(r'["\']?explanation["\']?\s*[:=]\s*["\']([^"\']{1,400})["\']', s, re.I)
            if m:
                out['explanation'] = m.group(1).strip()
            else:
                # try looser capture
                m = re.search(r'explanation\s*[:=]\s*([^,\]\}]{10,200})', s, re.I)
                if m:
                    out['explanation'] = m.group(1).strip().strip(' "\'')
            # recommendations as bracketed list
            m = re.search(r'["\']?recommendations["\']?\s*[:=]\s*\[([^\]]{1,400})\]', s, re.I)
            if m:
                items_raw = m.group(1)
                # split on '","' or '", ' or ',' heuristically
                items = re.split(r'"\s*,\s*"|\'\s*,\s*\'|,\s*', items_raw)
                items = [it.strip().strip('"').strip("'").strip() for it in items if it.strip()]
                if items:
                    out['recommendations'] = items
            else:
                # single recommendation string
                m = re.search(r'["\']?recommendation["\']?\s*[:=]\s*["\']([^"\']{3,200})["\']', s, re.I)
                if m:
                    out['recommendations'] = [m.group(1).strip()]
        except Exception:
            pass
        return out if out else None

    classifications = []
    valid_predictions = []
    seen_texts = []  # preserve order

    for output_str in generated_outputs or []:
        if not output_str or not isinstance(output_str, str):
            continue
        seen_texts.append(output_str)
        parsed = None
        # 1) try extracting balanced JSON substrings (handles multiple objects)
        for sub in extract_json_substrings(output_str):
            parsed = try_parse_json(sub)
            if isinstance(parsed, dict):
                # normalize keys and collect
                break
        # 2) if none found, try parsing whole string
        if parsed is None:
            parsed = try_parse_json(output_str)
        # 3) if still none, try regex heuristics
        if parsed is None:
            heur = regex_extract_fields(output_str)
            if heur:
                parsed = heur

        if isinstance(parsed, dict) and parsed.get('classification'):
            # Normalize fields
            cls = str(parsed.get('classification')).strip().lower()
            expl = parsed.get('explanation')
            if isinstance(expl, list):
                expl = ' '.join(map(str, expl))
            elif expl is not None:
                expl = str(expl).strip()
            recs = None
            if 'recommendations' in parsed and parsed['recommendations'] is not None:
                if isinstance(parsed['recommendations'], list):
                    recs = [str(r).strip() for r in parsed['recommendations'] if r is not None]
                else:
                    # may be single string with commas; split heuristically
                    r = parsed['recommendations']
                    if isinstance(r, str) and (',' in r or ';' in r):
                        parts = re.split(r'\s*[;,]\s*', r)
                        recs = [p.strip().strip('"').strip("'") for p in parts if p.strip()]
                    else:
                        recs = [str(r).strip()]
            classifications.append(cls)
            valid_predictions.append({'classification': cls, 'explanation': expl, 'recommendations': recs, 'raw': output_str})

    # If no classification tokens extracted, return None to let caller inspect raw outputs
    if not classifications:
        return None, None, []

    counts = _Counter(classifications)
    most_common = counts.most_common()
    if not most_common:
        return None, None, []

    top_count = most_common[0][1]
    top_classes = [c for c, cnt in most_common if cnt == top_count]

    # tie-breaking: prefer deterministic order by first-seen valid_predictions
    chosen_class = None
    if len(top_classes) == 1:
        chosen_class = top_classes[0]
    else:
        for vp in valid_predictions:
            if vp['classification'] in top_classes:
                chosen_class = vp['classification']
                break
        if chosen_class is None:
            chosen_class = top_classes[0]

    # pick first matching valid prediction to extract explanation/recommendations
    for vp in valid_predictions:
        if vp['classification'] == chosen_class:
            explanation = vp.get('explanation') or "N/A"
            recommendations = vp.get('recommendations')
            if isinstance(recommendations, list) and recommendations:
                return chosen_class, explanation, recommendations
            # Always return three values, recommendations as list (even if missing)
            return chosen_class, explanation, []
    # Always return three values
    return chosen_class, None, []

def model_predict(input_text, num_return_sequences=8, max_length=256):
    inputs = tokenizer(input_text, return_tensors="pt", max_length=256, truncation=True)
    inputs = {k: v.to(device) for k, v in inputs.items()}
    tries = [
        {"num_return_sequences": num_return_sequences, "do_sample": True, "top_k": 50, "top_p": 0.95},
        {"num_return_sequences": min(12, num_return_sequences*2), "do_sample": True, "top_k": 80, "top_p": 0.98}
    ]
    all_generated = []
    for params in tries:
        try:
            with torch.no_grad():
                output_tokens = model.generate(
                    input_ids=inputs["input_ids"],
                    attention_mask=inputs["attention_mask"],
                    max_length=max_length,
                    num_return_sequences=params.get("num_return_sequences", num_return_sequences),
                    do_sample=params.get("do_sample", True),
                    top_k=params.get("top_k", 50),
                    top_p=params.get("top_p", 0.95)
                )
                generated_outputs = [tokenizer.decode(token_ids, skip_special_tokens=True) for token_ids in output_tokens]
                all_generated.extend(generated_outputs)
        except Exception as e:
            print('[model_predict] generation error:', e)
            continue

    # Log generated outputs for debugging
    try:
        print("[model_predict] generated_outputs (combined):")
        for i, out in enumerate(all_generated):
            print(i, out)
    except Exception:
        pass

    # return both the voted prediction and the raw generated outputs for debugging/fallback
    classification, explanation, recommendation = vote_on_predictions(all_generated)
    return classification, explanation, recommendation, all_generated

def _normalize_to_list(value):
    """Normalize recommendation-like value into a cleaned list of strings (may be empty)."""
    if value is None:
        return []
    if isinstance(value, list):
        out = []
        for v in value:
            if isinstance(v, list):
                out.extend(_normalize_to_list(v))
            elif isinstance(v, str):
                # split on common separators if multiple recommendations in one string
                if ';' in v:
                    out.extend([p.strip() for p in v.split(';') if p.strip()])
                elif '\n' in v:
                    out.extend([p.strip() for p in v.splitlines() if p.strip()])
                elif ',' in v and len(v) < 200:
                    parts = [p.strip() for p in v.split(',') if p.strip()]
                    if len(parts) > 1:
                        out.extend(parts)
                    else:
                        out.append(v.strip())
                else:
                    out.append(v.strip())
            elif v is not None:
                out.append(str(v).strip())
        return [x for x in out if x]
    if isinstance(value, str):
        s = value.strip()
        if not s:
            return []
        # try to parse JSON array encoded as string
        try:
            parsed = json.loads(s)
            if isinstance(parsed, list):
                return _normalize_to_list(parsed)
        except Exception:
            pass
        # split heuristically on common separators if there are multiple items
        if ';' in s:
            return [p.strip() for p in s.split(';') if p.strip()]
        if '\n' in s:
            return [p.strip() for p in s.splitlines() if p.strip()]
        if ',' in s and len(s) < 200:
            parts = [p.strip() for p in re.split(r'\s*,\s*', s) if p.strip()]
            if len(parts) > 1:
                return parts
        return [s]
    return []

def improve_recommendation_with_agent(recommendation):
    """
    Use a4f.co agent (OpenAI SDK) to improve/summarize the recommendation.
    Returns improved recommendations as a list of bullet points, or the original if API fails.
    """
    try:
        a4f_api_key = "ddc-a4f-2ce69a306c8f442ab887ce1179429446"
        a4f_base_url = "https://api.a4f.co/v1"
        client = openai.OpenAI(
            api_key=a4f_api_key,
            base_url=a4f_base_url,
        )
        completion = client.chat.completions.create(
            model="provider-3/gpt-5-nano",
            messages=[
                {"role": "user", "content": f"Format these health recommendations as concise, actionable bullet points:\n{recommendation}"}
            ]
        )
        improved = completion.choices[0].message.content if completion.choices else None
        if improved:
            # Split into bullet points
            return [p.strip('-• ').strip() for p in improved.split('\n') if p.strip()]
    except Exception as e:
        if FASTAPI_DEBUG_OUTPUTS:
            print(f"[Agent API] Error improving recommendation: {e}")
    # fallback: split original recommendation into points
    if isinstance(recommendation, list):
        return [str(r).strip() for r in recommendation if str(r).strip()]
    if isinstance(recommendation, str):
        return [r.strip() for r in recommendation.split('\n') if r.strip()]
    return []

def canonicalize_classification(cls: Union[str, None]) -> Union[str, None]:
    """Map noisy classification tokens to canonical set or return normalized token."""
    if not cls:
        return None
    s = str(cls).strip().lower()
    if "obes" in s:
        return "obese"
    if "under" in s and "weight" in s:
        return "underweight"
    if "underweight" == s:
        return "underweight"
    if "over" in s and ("weight" in s or "wt" in s or s.startswith("over")):
        return "overweight"
    if "overweight" == s or s == "over weight":
        return "overweight"
    if s in ("normal", "healthy", "normal weight"):
        return "normal"
    if s in {"underweight", "normal", "overweight", "obese"}:
        return s
    return s

def vote_on_recommendations(generated_outputs):
    """
    Extract all recommendations from model outputs and rank by frequency.
    Returns top 2 most frequent recommendations as a list.
    """
    all_recs = []
    for output_str in generated_outputs or []:
        if not output_str or not isinstance(output_str, str):
            continue
        try:
            prediction_data = None
            try:
                prediction_data = json.loads(output_str)
            except Exception:
                start = output_str.find('{')
                end = output_str.rfind('}')
                if start != -1 and end != -1 and end > start:
                    prediction_data = json.loads(output_str[start:end+1])
            if prediction_data and isinstance(prediction_data, dict):
                recs = []
                if "recommendations" in prediction_data:
                    recs = _normalize_to_list(prediction_data["recommendations"])
                elif "recommendation" in prediction_data:
                    recs = _normalize_to_list(prediction_data["recommendation"])
                all_recs.extend(recs)
        except Exception:
            m = re.search(r'["\']?recommendations["\']?\s*[:=]\s*\[([^\]]{1,400})\]', output_str, re.I)
            if m:
                items_raw = m.group(1)
                items = re.split(r'"\s*,\s*"|\'\s*,\s*\'|,\s*', items_raw)
                items = [it.strip().strip('"').strip("'").strip() for it in items if it.strip()]
                all_recs.extend(items)
            else:
                m = re.search(r'["\']?recommendation["\']?\s*[:=]\s*["\']([^"\']{3,200})["\']', output_str, re.I)
                if m:
                    all_recs.extend(_normalize_to_list(m.group(1).strip()))
    rec_counter = _Counter(all_recs)
    most_common = rec_counter.most_common(2)
    return [rec for rec, cnt in most_common if rec]

@app.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest):
    # Build prompt for the model
    base_info = (
        f"Age: {request.age}; Sex: {request.sex}; Height: {request.height} cm; Weight: {request.weight} kg; "
        f"Activity: {request.activity}; Diet: {request.diet}; Smoking: {request.smoking}; Comorbidities: {request.comorbidities}"
    )
    instruction = (
        "You are a medical assistant that must ONLY output a single JSON object (no extra text, no explanation) "
        "following this schema:\n"
        "{\"classification\": <string>, \"explanation\": <string>, \"recommendations\": <array of strings>}\n"
        "The classification must be one of: \"underweight\", \"normal\", \"overweight\", \"obese\".\n"
        "Example output exactly (including quotes and JSON structure):\n"
        "{\"classification\": \"overweight\", \"explanation\": \"BMI indicates overweight.\", \"recommendations\": [\"Increase physical activity\", \"Reduce caloric intake\"]}\n"
        "Now produce the JSON output for the following patient data (ONLY the JSON object):\n"
    )
    input_text = instruction + base_info

    try:
        classification, explanation, recommendations, raw_generated = model_predict(input_text)
    except Exception as e:
        print('[predict] model_predict raised exception:', e)
        return PredictResponse(
            classification="error",
            explanation=str(e),
            recommendation=[],
            bmi=None
        )

    # Calculate BMI from request data and always show it
    try:
        height_m = float(request.height) / 100.0
        bmi_val = round(float(request.weight) / (height_m * height_m), 1)
    except Exception:
        bmi_val = None

    # Use BMI to determine canonical classification and explanation
    if bmi_val is not None:
        if bmi_val < 18.5:
            canon_cls = "underweight"
            explanation = "BMI indicates underweight."
        elif bmi_val < 25:
            canon_cls = "normal"
            explanation = "BMI indicates normal weight."
        elif bmi_val < 30:
            canon_cls = "overweight"
            explanation = "BMI indicates overweight."
        else:
            canon_cls = "obese"
            explanation = "BMI indicates obesity."
    else:
        canon_cls = canonicalize_classification(classification) or str(classification).strip().lower()
        # fallback explanation from model
        explanation = explanation or "No explanation available."

    voted_reco = vote_on_recommendations(raw_generated)
    # If overweight or obese and no recommendations, provide deterministic healthy recommendations
    if canon_cls in ["overweight", "obese"] and (not voted_reco or len(voted_reco) == 0):
        voted_reco = [
            "Increase daily physical activity to at least 150–300 minutes per week.",
            "Reduce portion sizes and limit sugary drinks; aim for a small daily calorie deficit."
        ]
    # For normal/underweight, always provide at least a generic recommendation
    if canon_cls == "normal" and (not voted_reco or len(voted_reco) == 0):
        voted_reco = ["Maintain a balanced diet and regular physical activity."]
    if canon_cls == "underweight" and (not voted_reco or len(voted_reco) == 0):
        voted_reco = ["Increase calorie intake with nutritious foods and consult a healthcare provider."]

    improved_reco = improve_recommendation_with_agent(voted_reco)

    return PredictResponse(
        classification=canon_cls,
        explanation=explanation,
        recommendation=improved_reco,
        bmi=bmi_val
    )

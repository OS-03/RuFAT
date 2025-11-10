import { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'motion/react';
import {  Loader2, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Slider } from './ui/slider';
import { Progress } from './ui/progress';
import { exportToPDF } from '../utils/pdfExport';
import { getJwtToken } from '../utils/auth';

export function PredictionPage({ user }) {

  const safeStr = (v) => {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    if (Array.isArray(v)) return v; // do not join arrays
    if (typeof v === 'object') {
      if ('detail' in v && typeof v.detail === 'string') return v.detail;
      if ('error' in v && typeof v.error === 'string') return v.error;
      try { return JSON.stringify(v); } catch (e) { return String(v); }
    }
    return String(v);
  };
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  
  const [formData, setFormData] = useState({
    gender: '',
    age: 25,
    height: 170,
    weight: 70,
    activity: 'Moderate',
    diet: 'Balanced',
    smoking: 'No',
    comorbidities: '',
    favoriteSport: '',
    sleepHours: 7,
    stressLevel: 'Medium',
    favoriteSnack: '',
    waterIntake: 2,
    screenTime: 3,
    activityFrequency: 3,
    transportation: '',
  });

  const totalSteps = 4;

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);
    try {

      const payload = {
        age: formData.age,
        sex: formData.gender,
        height: formData.height,
        weight: formData.weight,
        activity: formData.activity,
        diet: formData.diet,
        smoking: formData.smoking,
        comorbidities: formData.comorbidities,
      };
  // Call backend directly (dev server doesn't proxy by default) and include JWT if present
  const token = getJwtToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  // Use explicit backend URL
  const response = await axios.post('http://localhost:3001/api/predict', payload, { headers });
      // Normalize various backend shapes into the PredictionResult required by UI
      const data = response.data || {};


  let parsed = null;
      if (data.result && data.result.parsed) parsed = data.result.parsed.parsed || data.result.parsed;
      if (!parsed && data.parsed) parsed = data.parsed.parsed || data.parsed;
      if (!parsed && data.result && data.result.model_response) parsed = data.result.model_response;
      if (!parsed && data.model_response) parsed = data.model_response;

      // If parsed is a string, try to extract JSON safely
      if (typeof parsed === 'string') {
        try {
          parsed = JSON.parse(parsed);
        } catch (e) {
          // leave as string
        }
      }

      // Build a friendly result object for the UI
  let recommendationRaw = (parsed && (parsed.recommendations ? parsed.recommendations : parsed?.recommendation)) || parsed?.recommendations || data.recommendation || '';
  // If recommendationRaw is a string, try to split into array if it looks like bullet points or is separated by newlines/semicolons/commas
  let recommendationArr = Array.isArray(recommendationRaw)
    ? recommendationRaw
    : typeof recommendationRaw === 'string'
      ? recommendationRaw.split(/\n|;|,/).map(s => s.trim()).filter(Boolean)
      : [recommendationRaw];
  const uiResult = {
    classification: safeStr((parsed && parsed.classification) || parsed?.classification || data.classification || 'Unknown'),
    explanation: safeStr((parsed && parsed.explanation) || parsed?.explanation || data.explanation || 'No explanation available'),
    recommendation: recommendationArr,
    bmi: parsed?.bmi || data?.bmi || data?.result?.bmi || undefined,
  };

  uiResult.id = data.id || data._id || data.result?.prediction_id || undefined;
  uiResult.timestamp = data.result?.updated_at || new Date().toISOString();
      setResult(uiResult);
  } catch (error) {
      let msg = 'Prediction failed. Please try again.';
      if (axios.isAxiosError(error) && error.response?.data) {
        msg = safeStr(error.response.data);
      } else if (error?.message) {
        msg = safeStr(error.message);
      }
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setResult({ classification: 'Error', explanation: 'Authentication required. Please login to use prediction.', recommendation: '' });
      } else {
        setResult({ classification: 'Error', explanation: msg, recommendation: '' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setStep(1);
    setFormData({
      gender: '',
      age: 25,
      height: 170,
      weight: 70,
      activity: 'Moderate',
      diet: 'Balanced',
      smoking: 'No',
      comorbidities: '',
      favoriteSport: '',
      sleepHours: 7,
      stressLevel: 'Medium',
      favoriteSnack: '',
      waterIntake: 2,
      screenTime: 3,
      activityFrequency: 3,
      transportation: '',
    });
  };

  const isStepValid = () => {
    switch (step) {
      case 1:
        return formData.gender && formData.age && formData.height && formData.weight;
      case 2:
        return formData.activity && formData.diet && formData.smoking;
      case 3:
        return true; // Dummy step, always valid
      case 4:
        return true; // Dummy step, always valid
      default:
        return false;
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'Low':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'Moderate':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'High':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'Very High':
      case 'Extreme':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (result) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)]">
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 bg-white shadow-xl border-2 border-[var(--teal-600)]/20">
            <h2 className="text-3xl text-center mb-4 text-gray-900">Assessment Complete</h2>
            <div className="mb-6">
              <div className="mb-2"><strong>Classification:</strong> {result.classification}</div>
              {result.bmi !== undefined && (
                <div className="mb-2"><strong>BMI:</strong> {result.bmi}</div>
              )}
              <div className="mb-2"><strong>Explanation:</strong> {result.explanation}</div>
              <div className="mb-2"><strong>Recommendation:</strong>
                {Array.isArray(result.recommendation) ? (
                  <ul className="list-disc ml-6">
                    {result.recommendation.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                ) : (
                  <span>{result.recommendation}</span>
                )}
              </div>
            </div>
            <div className="flex gap-4 mb-4">
              <Button onClick={handleReset} className="flex-1">New Assessment</Button>
              <Button
                onClick={() => {
                  // construct a payload compatible with exportToPDF
                  const pdfPayload = {
                    id: result?.id || undefined,
                    timestamp: result?.timestamp || new Date().toISOString(),
                    bmi: result?.bmi || undefined,
                    category: result.classification || 'Unknown',
                    riskLevel: result.classification || 'Unknown',
                    confidence: result?.confidence || 0.0,
                    recommendations: result.recommendation ? result.recommendation.split(';').map((s) => s.trim()) : [],
                  };
                  exportToPDF(pdfPayload, user?.name);
                }}
                variant="outline"
                className="flex-1 border-2 border-[var(--teal-600)] text-[var(--teal-700)] hover:bg-[var(--teal-50)]"
              >
                <FileText className="w-5 h-5 mr-2" />
                Export PDF
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)]">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl sm:text-5xl mb-4 bg-gradient-to-r from-[var(--teal-700)] to-[var(--cyan-600)] bg-clip-text text-transparent">
            Health Assessment
          </h1>
          <p className="text-xl text-gray-600">
            Complete the form below to get your personalized results
          </p>
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8"
        >
          <div className="flex justify-between mb-2">
            <span className="text-sm text-gray-600">Step {step} of {totalSteps}</span>
            <span className="text-sm text-[var(--teal-700)]">{Math.round((step / totalSteps) * 100)}%</span>
          </div>
          <Progress value={(step / totalSteps) * 100} className="h-2" />
        </motion.div>

        {/* Form Card */}
        <Card className="p-8 bg-white shadow-xl border-2 border-[var(--teal-600)]/20">
          <AnimatePresence mode="wait">
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <div>
                <div className="space-y-6">
                  <div>
                    <Label>Gender</Label>
                    <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Age</Label>
                    <Slider
                      value={[formData.age]}
                      onValueChange={value => handleInputChange('age', value[0])}
                      min={15}
                      max={80}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Height</Label>
                    <Slider
                      value={[formData.height]}
                      onValueChange={value => handleInputChange('height', value[0])}
                      min={140}
                      max={210}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Weight</Label>
                    <Slider
                      value={[formData.weight]}
                      onValueChange={value => handleInputChange('weight', value[0])}
                      min={40}
                      max={150}
                      step={1}
                    />
                  </div>
                  {/* Dummy fields for UI appeal */}
                  <div>
                    <Label>Favorite Sport</Label>
                    <Input value={formData.favoriteSport} onChange={e => handleInputChange('favoriteSport', e.target.value)} placeholder="e.g. Football" />
                  </div>
                  <div className="space-y-2">
                    <Label>Sleep Hours</Label>
                    <Slider
                      value={[formData.sleepHours]}
                      onValueChange={value => handleInputChange('sleepHours', value[0])}
                      min={4}
                      max={12}
                      step={1}
                    />
                  </div>
                  <div>
                    <Label>Stress Level</Label>
                    <Select value={formData.stressLevel} onValueChange={(value) => handleInputChange('stressLevel', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select stress level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Medical History */}
            {step === 2 && (
              <div>
                <div className="space-y-6">
                  <div>
                    <Label>Comorbidities</Label>
                    <Input value={formData.comorbidities} onChange={e => handleInputChange('comorbidities', e.target.value)} placeholder="e.g. diabetes, hypertension" />
                  </div>
                  <div>
                    <Label>Activity Level</Label>
                    <Select value={formData.activity} onValueChange={(value) => handleInputChange('activity', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select activity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Moderate">Moderate</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Diet Type</Label>
                    <Select value={formData.diet} onValueChange={(value) => handleInputChange('diet', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select diet" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Balanced">Balanced</SelectItem>
                        <SelectItem value="High Protein">High Protein</SelectItem>
                        <SelectItem value="High Carb">High Carb</SelectItem>
                        <SelectItem value="High Fat">High Fat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Smoking</Label>
                    <Select value={formData.smoking} onValueChange={(value) => handleInputChange('smoking', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select smoking" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="No">No</SelectItem>
                        <SelectItem value="Yes">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Dummy Habits (UI only) */}
            {step === 3 && (
              <div>
                <div className="space-y-6">
                  <div>
                    <Label>Favorite Snack</Label>
                    <Input value={formData.favoriteSnack || ''} onChange={e => handleInputChange('favoriteSnack', e.target.value)} placeholder="e.g. Chips" />
                  </div>
                  <div className="space-y-2">
                    <Label>Water Intake</Label>
                    <Slider
                      value={[formData.waterIntake || 2]}
                      onValueChange={value => handleInputChange('waterIntake', value[0])}
                      min={1}
                      max={5}
                      step={0.5}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Screen Time</Label>
                    <Slider
                      value={[formData.screenTime || 3]}
                      onValueChange={value => handleInputChange('screenTime', value[0])}
                      min={0}
                      max={12}
                      step={1}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Dummy Physical Activity (UI only) */}
            {step === 4 && (
              <div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label>Physical Activity Frequency</Label>
                    <Slider
                      value={[formData.activityFrequency || 3]}
                      onValueChange={value => handleInputChange('activityFrequency', value[0])}
                      min={0}
                      max={7}
                      step={1}
                    />
                  </div>
                  <div>
                    <Label>Main Transportation</Label>
                    <Select value={formData.transportation || ''} onValueChange={(value) => handleInputChange('transportation', value)}>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Select transportation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Automobile">Automobile</SelectItem>
                        <SelectItem value="Motorbike">Motorbike</SelectItem>
                        <SelectItem value="Bike">Bike</SelectItem>
                        <SelectItem value="Public_Transportation">Public Transportation</SelectItem>
                        <SelectItem value="Walking">Walking</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <Button
                onClick={handlePrevious}
                variant="outline"
                className="flex-1 border-2 border-[var(--teal-600)] text-[var(--teal-700)] hover:bg-[var(--teal-50)]"
              >
                Previous
              </Button>
            )}
            {step < totalSteps ? (
              <Button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="flex-1 bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next Step
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!isStepValid() || loading}
                className="flex-1 bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Get Results'
                )}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

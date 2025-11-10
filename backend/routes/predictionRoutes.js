import express from 'express';
import axios from 'axios';
import { toMongo, getAll } from '../controllers/predictionController.js';

const FASTAPI_PREDICT_URL = process.env.FASTAPI_PREDICT_URL || 'http://localhost:8000/predict';

const router = express.Router();

// POST /predict - save prediction with Python model inference
router.post('/predict', async (req, res) => {
  try {
    // Call Python microservice for model inference (FastAPI)
    const pyResp = await axios.post(FASTAPI_PREDICT_URL, req.body, { timeout: 120000 });
    const pyData = pyResp.data || {};
    const classification = pyData.classification ;
    const explanation = pyData.explanation ;
    const bmi = pyData.bmi; // <-- Ensure BMI is extracted
    let rawReco = pyData.recommendations ?? pyData.recommendation ?? pyData.recommendation_list ?? pyData.recommendationText ?? pyData.reco ?? null;

    let recommendation = '';
    let recommendations_list = null;
    try {
      if (Array.isArray(rawReco)) {
        recommendations_list = rawReco;
        recommendation = rawReco.map(item => (typeof item === 'object' ? JSON.stringify(item) : String(item))).join('; ');
      } else if (rawReco && typeof rawReco === 'object') {
        recommendations_list = rawReco;
        recommendation = JSON.stringify(rawReco);
      } else if (rawReco == null) {
        recommendation = '';
      } else {
        recommendation = String(rawReco);
      }
    } catch (e) {
      recommendation = String(rawReco ?? '');
    }

    // Merge results into request body
    const saveData = {
      ...req.body,
      classification,
      explanation,
      recommendation,
      recommendations_list,
      bmi // <-- Add BMI to saved data and response
    };

    // Save to DB - controller will throw DB_NOT_CONNECTED or DB_SAVE_TIMEOUT on failure
    const saved = await toMongo(saveData);
    // Ensure BMI is included in the response to frontend
    res.status(201).json({
      ...saveData,
      bmi 
    });
  } catch (err) {
    console.error('Prediction route error', err?.response?.data || err.message || err);

    // Handle DB-specific failures with 503 (service unavailable)
    if (err?.code === 'DB_NOT_CONNECTED') {
      return res.status(503).json({ error: 'Database not connected. Please try again later.' });
    }
    if (err?.code === 'DB_SAVE_TIMEOUT') {
      return res.status(503).json({ error: 'Database write timed out. Please try again later.' });
    }

    // If the upstream service returned a non-2xx status, forward a helpful string message
    if (err?.response) {
      const upstream = err.response.data;
      let message = 'Upstream prediction service error';
      try {
        if (typeof upstream === 'string') message = upstream;
        else if (upstream && typeof upstream === 'object') {
          if (typeof upstream.detail === 'string') message = upstream.detail;
          else if (typeof upstream.error === 'string') message = upstream.error;
          else message = JSON.stringify(upstream);
        }
      } catch (e) {
        message = String(upstream);
      }
      return res.status(err.response.status || 502).json({ error: message });
    }

    // default fallback
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET /predict - get all predictions
router.get('/predict', async (req, res) => {
  try {
    const predictions = await getAll();
    res.json(predictions);
  } catch (err) {
    console.error('Get predictions error', err?.message || err);
    if (err?.code === 'DB_NOT_CONNECTED') {
      return res.status(503).json({ error: 'Database not connected. Please try again later.' });
    }
    res.status(500).json({ error: err.message });
  }
});

export default router;
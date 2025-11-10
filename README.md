# RuFAT: Obesity Predictor

## Overview
RuFAT is an AI-powered health assessment tool that predicts obesity risk using user inputs and provides actionable recommendations. The system consists of:
- **Frontend**: React + Vite (TypeScript)
- **Backend**: Express.js (ES6 modules) + MongoDB
- **Model Inference**: Python microservice (FastAPI)

---

## API Endpoints

### Backend (Express)

#### `POST /api/predict/predict`
- **Description**: Receives user health data, returns prediction and recommendations.
- **Request Body** (JSON):
```
{
  "age": 25,
  "sex": "Male",
  "height": 170,
  "weight": 70,
  "activity": "Moderate",
  "diet": "Balanced",
  "smoking": "No",
  "comorbidities": "diabetes, hypertension"
}
```
- **Response** (JSON):
```
{
  "classification": "Obese",
  "explanation": "BMI is above healthy range.",
  "recommendation": "Increase physical activity and consult a nutritionist."
}
```
- **Error Response**:
```
{
  "classification": "Error",
  "explanation": "Please fill all required fields.",
  "recommendation": ""
}
```

---

### Python Microservice (FastAPI)
- **Endpoint**: `/predict`
- **Method**: POST
- **Payload**: Same as above
- **Returns**: Model prediction and recommendations

---

## Frontend Integration
- The frontend form collects user data and sends a POST request to `/api/predict/predict`.
- Displays classification, explanation, and recommendation in the UI.
- Handles loading and error states.

---

## Example Usage
```js
// axios POST from frontend
axios.post('/api/predict/predict', {
  age: 30,
  sex: 'Female',
  height: 160,
  weight: 80,
  activity: 'Low',
  diet: 'High Carb',
  smoking: 'Yes',
  comorbidities: 'hypertension'
})
.then(res => {
  // res.data: { classification, explanation, recommendation }
})
.catch(err => {
  // handle error
});
```

---

## Error Handling
- If required fields are missing, backend returns an error object.
- Frontend displays error message to user.

---

## Project Structure
```
backend/   # Express + MongoDB
frontend/  # React + Vite
```

---

## Quick Start
1. **Backend**: `cd backend && npm install && npm start`
2. **Frontend**: `cd frontend && npm install && npm run dev`
3. **Python Microservice**: `cd backend && python api.py`

---

## Contact
For support, use the Contact page in the app.

---

## License
MIT

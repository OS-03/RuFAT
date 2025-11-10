// Mock API service for obesity prediction
// In production, replace with actual Flask API endpoints

interface PredictionInput {
  gender: string;
  age: number;
  height: number;
  weight: number;
  familyHistory: string;
  favc: string;
  fcvc: number;
  ncp: number;
  caec: string;
  smoke: string;
  ch2o: number;
  scc: string;
  faf: number;
  tue: number;
  calc: string;
  mtrans: string;
}

interface PredictionResult {
  id: string;
  category: string;
  bmi: number;
  riskLevel: string;
  confidence: number;
  recommendations: string[];
  timestamp: string;
}

interface FeedbackData {
  predictionId: string;
  rating: number;
  comment: string;
  timestamp: string;
}

interface AnalyticsData {
  totalPredictions: number;
  categoryDistribution: Array<{ name: string; value: number }>;
  avgBMI: number;
  riskDistribution: Array<{ name: string; value: number }>;
  weeklyTrend: Array<{ date: string; count: number }>;
}

// BMI calculation
function calculateBMI(weight: number, height: number): number {
  // height in cm, weight in kg
  const heightInMeters = height / 100;
  return parseFloat((weight / (heightInMeters * heightInMeters)).toFixed(2));
}

// Obesity prediction algorithm (simplified)
function predictObesity(input: PredictionInput): Omit<PredictionResult, 'id' | 'timestamp'> {
  const bmi = calculateBMI(input.weight, input.height);
  
  let category = '';
  let riskLevel = '';
  
  // BMI-based categorization
  if (bmi < 18.5) {
    category = 'Underweight';
    riskLevel = 'Low';
  } else if (bmi >= 18.5 && bmi < 25) {
    category = 'Normal Weight';
    riskLevel = 'Low';
  } else if (bmi >= 25 && bmi < 30) {
    category = 'Overweight';
    riskLevel = 'Moderate';
  } else if (bmi >= 30 && bmi < 35) {
    category = 'Obesity Class I';
    riskLevel = 'High';
  } else if (bmi >= 35 && bmi < 40) {
    category = 'Obesity Class II';
    riskLevel = 'Very High';
  } else {
    category = 'Obesity Class III';
    riskLevel = 'Extreme';
  }
  
  // Adjust based on other factors
  let confidenceScore = 0.85;
  
  if (input.familyHistory === 'yes') confidenceScore += 0.05;
  if (input.favc === 'yes') confidenceScore += 0.02;
  if (input.smoke === 'yes') confidenceScore += 0.03;
  if (input.faf < 1) confidenceScore += 0.02;
  
  confidenceScore = Math.min(confidenceScore, 0.98);
  
  // Generate recommendations
  const recommendations: string[] = [];
  
  if (bmi >= 25) {
    recommendations.push('Consider a balanced diet with reduced calorie intake');
    recommendations.push('Increase physical activity to at least 150 minutes per week');
  }
  
  if (input.favc === 'yes') {
    recommendations.push('Limit high-calorie food consumption');
  }
  
  if (input.ch2o < 2) {
    recommendations.push('Increase water intake to at least 2 liters per day');
  }
  
  if (input.faf < 2) {
    recommendations.push('Incorporate regular exercise into your routine');
  }
  
  if (input.smoke === 'yes') {
    recommendations.push('Consider smoking cessation programs');
  }
  
  if (input.tue >= 2) {
    recommendations.push('Reduce screen time and sedentary behavior');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Maintain your current healthy lifestyle');
    recommendations.push('Regular health check-ups are recommended');
  }
  
  recommendations.push('Consult with a healthcare professional for personalized advice');
  
  return {
    category,
    bmi,
    riskLevel,
    confidence: parseFloat(confidenceScore.toFixed(2)),
    recommendations
  };
}

// Mock API: Predict endpoint
export async function predict(input: PredictionInput, userId?: string): Promise<PredictionResult> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const prediction = predictObesity(input);
  const result: PredictionResult = {
    id: `pred_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    ...prediction,
    timestamp: new Date().toISOString()
  };
  
  // Store in localStorage (simulating database)
  if (userId) {
    // Store user-specific predictions
    const userPredictions = JSON.parse(localStorage.getItem(`predictions_${userId}`) || '[]');
    userPredictions.push(result);
    localStorage.setItem(`predictions_${userId}`, JSON.stringify(userPredictions));
  } else {
    // Store anonymous predictions
    const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
    predictions.push(result);
    localStorage.setItem('predictions', JSON.stringify(predictions));
  }
  
  return result;
}

// Mock API: Submit feedback
export async function submitFeedback(feedback: FeedbackData): Promise<{ success: boolean }> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const feedbacks = JSON.parse(localStorage.getItem('feedbacks') || '[]');
  feedbacks.push(feedback);
  localStorage.setItem('feedbacks', JSON.stringify(feedbacks));
  
  return { success: true };
}

// Mock API: Get analytics
export async function getAnalytics(userId?: string): Promise<AnalyticsData> {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const predictions = userId 
    ? JSON.parse(localStorage.getItem(`predictions_${userId}`) || '[]')
    : JSON.parse(localStorage.getItem('predictions') || '[]');
  
  if (predictions.length === 0) {
    // Return demo data if no predictions exist
    return {
      totalPredictions: 0,
      categoryDistribution: [
        { name: 'Normal Weight', value: 0 },
        { name: 'Overweight', value: 0 },
        { name: 'Obesity Class I', value: 0 },
        { name: 'Obesity Class II', value: 0 },
        { name: 'Obesity Class III', value: 0 }
      ],
      avgBMI: 0,
      riskDistribution: [
        { name: 'Low', value: 0 },
        { name: 'Moderate', value: 0 },
        { name: 'High', value: 0 },
        { name: 'Very High', value: 0 }
      ],
      weeklyTrend: []
    };
  }
  
  // Calculate analytics
  const categoryCount: Record<string, number> = {};
  const riskCount: Record<string, number> = {};
  let totalBMI = 0;
  
  predictions.forEach((pred: PredictionResult) => {
    categoryCount[pred.category] = (categoryCount[pred.category] || 0) + 1;
    riskCount[pred.riskLevel] = (riskCount[pred.riskLevel] || 0) + 1;
    totalBMI += pred.bmi;
  });
  
  const categoryDistribution = Object.entries(categoryCount).map(([name, value]) => ({
    name,
    value
  }));
  
  const riskDistribution = Object.entries(riskCount).map(([name, value]) => ({
    name,
    value
  }));
  
  // Calculate weekly trend (last 7 days)
  const weeklyTrend: Array<{ date: string; count: number }> = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const count = predictions.filter((pred: PredictionResult) => {
      const predDate = new Date(pred.timestamp).toISOString().split('T')[0];
      return predDate === dateStr;
    }).length;
    
    weeklyTrend.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count
    });
  }
  
  return {
    totalPredictions: predictions.length,
    categoryDistribution,
    avgBMI: parseFloat((totalBMI / predictions.length).toFixed(2)),
    riskDistribution,
    weeklyTrend
  };
}

export type { PredictionInput, PredictionResult, FeedbackData, AnalyticsData };

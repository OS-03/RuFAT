import mongoose from 'mongoose';

const PredictionSchema = new mongoose.Schema({
  age: { type: Number, required: true },
  sex: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  height: { type: Number, required: true },
  weight: { type: Number, required: true },
  activity: { type: String, required: true },
  diet: { type: String, required: true },
  smoking: { type: String, enum: ['Yes', 'No'], required: true },
  comorbidities: { type: String },
  classification: { type: String },
  explanation: { type: String },
  recommendation: { type: mongoose.Schema.Types.Mixed },
  recommendations_list: { type: Array, default: undefined },
  user_id: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Prediction = mongoose.model('Prediction', PredictionSchema);
export default Prediction;
import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const aiInsightSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  userId: { type: String, ref: 'User', required: true },
  insight: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

const AiInsight = mongoose.model('AiInsight', aiInsightSchema);
export default AiInsight;

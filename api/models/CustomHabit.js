import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const customHabitSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  userId: { type: String, ref: 'User', required: true },
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String, default: 'Other' },
  color: { type: String, default: '#4F46E5' }
}, { timestamps: true });

const CustomHabit = mongoose.model('CustomHabit', customHabitSchema);
export default CustomHabit;

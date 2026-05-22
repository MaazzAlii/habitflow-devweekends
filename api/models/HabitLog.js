import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

const habitLogSchema = new mongoose.Schema({
  _id: { type: String, default: uuidv4 },
  habitId: { type: String, ref: 'CustomHabit', required: true },
  userId: { type: String, ref: 'User', required: true },
  date: { type: Date, required: true },
  completed: { type: Boolean, default: false }
});

const HabitLog = mongoose.model('HabitLog', habitLogSchema);
export default HabitLog;

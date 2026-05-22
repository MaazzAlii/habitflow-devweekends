import CustomHabit from '../models/CustomHabit.js';
import HabitLog from '../models/HabitLog.js';
import { awardXP } from '../services/gamification.js';
import { calculateStreak } from '../utils/streakCalculator.js';

export const getHabits = async (req, res, next) => {
  try {
    const habits = await CustomHabit.find({ userId: req.userId });
    
    // For each habit, fetch today's log and streak info
    const habitsWithStats = await Promise.all(habits.map(async (habit) => {
      const today = new Date().setHours(0,0,0,0);
      const log = await HabitLog.findOne({ habitId: habit._id, date: today });
      const streak = await calculateStreak(habit._id);
      
      return {
        ...habit.toObject(),
        completedToday: log?.completed || false,
        currentStreak: streak.current,
        personalBest: streak.best
      };
    }));
    
    res.json({ success: true, data: habitsWithStats });
  } catch (error) {
    next(error);
  }
};

export const createHabit = async (req, res, next) => {
  try {
    const habit = await CustomHabit.create({
      userId: req.userId,
      ...req.body
    });
    res.status(201).json({ success: true, data: habit });
  } catch (error) {
    next(error);
  }
};

export const updateHabit = async (req, res, next) => {
  try {
    const habit = await CustomHabit.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!habit) return res.status(404).json({ success: false, error: 'Habit not found' });
    res.json({ success: true, data: habit });
  } catch (error) {
    next(error);
  }
};

export const deleteHabit = async (req, res, next) => {
  try {
    const habit = await CustomHabit.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ success: false, error: 'Habit not found' });
    
    // Delete associated logs
    await HabitLog.deleteMany({ habitId: req.params.id });
    res.json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

export const logHabit = async (req, res, next) => {
  try {
    const { completed } = req.body;
    const today = new Date().setHours(0,0,0,0);
    
    const log = await HabitLog.findOneAndUpdate(
      { habitId: req.params.id, userId: req.userId, date: today },
      { completed },
      { new: true, upsert: true }
    );
    
    if (completed) {
      await awardXP(req.userId, 20, 'habit', req.params.id);
    }
    
    res.json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
};

export const getHabitStats = async (req, res, next) => {
  try {
    const habits = await CustomHabit.find({ userId: req.userId });
    
    // Simplistic overview for completion percentage over the last 30 days
    const stats = await Promise.all(habits.map(async (h) => {
      const logs = await HabitLog.countDocuments({ habitId: h._id, completed: true });
      return { habitId: h._id, name: h.name, totalCompleted: logs };
    }));
    
    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

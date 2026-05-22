import NamazLog from '../models/NamazLog.js';
import WorkSession from '../models/WorkSession.js';
import ExerciseLog from '../models/ExerciseLog.js';

import TodoTask from '../models/TodoTask.js';
import CustomHabit from '../models/CustomHabit.js';
import HabitLog from '../models/HabitLog.js';
import User from '../models/User.js';

export const getAllUserData = async (req, res, next) => {
  try {
    const userId = req.userId;
    
    // 1. User Summary
    const user = await User.findById(userId).select('-password');
    
    // 2. Namaz
    const namazLogs = await NamazLog.find({ userId }).sort({ date: 1 });
    
    // 3. Work & Focus
    const workSessions = await WorkSession.find({ userId });

    
    // 4. Exercise
    const exerciseLogs = await ExerciseLog.find({ userId });
    
    // 5. Todo Tasks
    const todoTasks = await TodoTask.find({ userId });
    
    // 6. Custom Habits & Logs
    const customHabits = await CustomHabit.find({ userId });
    const habitLogs = await HabitLog.find({ userId });

    res.json({
      success: true,
      data: {
        user,
        namazLogs,
        workSessions,

        exerciseLogs,
        todoTasks,
        customHabits,
        habitLogs
      }
    });

  } catch (error) {
    next(error);
  }
};

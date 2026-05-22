import NamazLog from '../models/NamazLog.js';
import { awardXP } from '../services/gamification.js';

// Helper to parse date consistently
const parseLocalDate = (dateParam) => {
  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    // Parse in UTC to ensure no local server timezone offsets shift the date
    const parsedDate = new Date(`${dateParam}T00:00:00.000Z`);
    console.log(`[Namaz Controller] Parsed date param '${dateParam}' to UTC Date:`, parsedDate.toISOString());
    return parsedDate;
  }
  const fallback = new Date();
  fallback.setHours(0, 0, 0, 0);
  console.log(`[Namaz Controller] No valid date param provided. Fallback to local server start of day:`, fallback.toISOString());
  return fallback;
};

export const getTodayNamaz = async (req, res) => {
  try {
    const todayDate = parseLocalDate(req.query.date);
    console.log(`[getTodayNamaz] Fetching log for userId: ${req.userId}, date: ${todayDate.toISOString()}`);
    
    let log = await NamazLog.findOne({ userId: req.userId, date: todayDate });
    if (!log) {
      console.log(`[getTodayNamaz] Log not found. Creating new empty log for date: ${todayDate.toISOString()}`);
      log = await NamazLog.create({ 
        userId: req.userId, 
        date: todayDate,
        fajr: false,
        zuhr: false,
        asr: false,
        maghrib: false,
        isha: false
      });
      console.log(`[getTodayNamaz] Successfully created log with ID: ${log._id}`);
    } else {
      console.log(`[getTodayNamaz] Found existing log with ID: ${log._id}`);
    }
    
    res.json({ success: true, data: log });
  } catch (error) {
    console.error(`[getTodayNamaz] Error:`, error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};

export const logNamaz = async (req, res) => {
  try {
    const { prayer, completed, date } = req.body;
    const todayDate = parseLocalDate(date);
    
    console.log(`[logNamaz] Toggle request - userId: ${req.userId}, prayer: ${prayer}, completed: ${completed}, target date: ${todayDate.toISOString()}`);
    
    // validate prayer name
    const validPrayers = ['fajr', 'zuhr', 'asr', 'maghrib', 'isha'];
    if (!validPrayers.includes(prayer)) {
      console.warn(`[logNamaz] Invalid prayer name: ${prayer}`);
      return res.status(400).json({ success: false, error: 'Invalid prayer name' });
    }
    
    let log = await NamazLog.findOne({ userId: req.userId, date: todayDate });
    if (!log) {
      console.log(`[logNamaz] No log found for ${todayDate.toISOString()}. Creating new one.`);
      log = new NamazLog({
        userId: req.userId,
        date: todayDate,
        fajr: false,
        zuhr: false,
        asr: false,
        maghrib: false,
        isha: false
      });
    }

    log[prayer] = completed;
    await log.save();
    console.log(`[logNamaz] Successfully saved Namaz log in MongoDB Atlas. ID: ${log._id}, Fajr: ${log.fajr}, Zuhr: ${log.zuhr}, Asr: ${log.asr}, Maghrib: ${log.maghrib}, Isha: ${log.isha}`);
    
    let xpAwarded = null;
    if (completed) {
      console.log(`[logNamaz] Awarding XP for completing ${prayer}`);
      xpAwarded = await awardXP(req.userId, 10, 'namaz', prayer);
    }
    
    res.json({ 
      success: true, 
      data: log,
      xpAwarded
    });
  } catch (error) {
    console.error(`[logNamaz] Error logging Namaz:`, error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMonthlyNamazStats = async (req, res) => {
  try {
    const todayDate = parseLocalDate(req.query.date);
    const startOfMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
    // Find all logs for the current month up to the end of the month
    const endOfMonth = new Date(todayDate.getFullYear(), todayDate.getMonth() + 1, 0, 23, 59, 59, 999);
    
    console.log(`[getMonthlyNamazStats] Fetching monthly stats for userId: ${req.userId}, range: ${startOfMonth.toISOString()} to ${endOfMonth.toISOString()}`);
    
    const logs = await NamazLog.find({ 
      userId: req.userId, 
      date: { $gte: startOfMonth, $lte: endOfMonth } 
    }).sort({ date: 1 });

    console.log(`[getMonthlyNamazStats] Found ${logs.length} logs for this month`);

    let totalPrayersCompleted = 0;

    logs.forEach(log => {
      let dailyCount = 0;
      if (log.fajr) dailyCount++;
      if (log.zuhr) dailyCount++;
      if (log.asr) dailyCount++;
      if (log.maghrib) dailyCount++;
      if (log.isha) dailyCount++;
      totalPrayersCompleted += dailyCount;
    });

    // ----------------------------------------------------
    // Robust Backward-Checking Streak Calculation
    // ----------------------------------------------------
    let currentStreakDays = 0;
    const msInDay = 24 * 60 * 60 * 1000;
    
    // We need to check all historical logs sorted descending to compute the correct streak
    const allLogsDesc = await NamazLog.find({ userId: req.userId }).sort({ date: -1 });
    console.log(`[getMonthlyNamazStats] Total historical logs for streak calculation: ${allLogsDesc.length}`);
    
    const getLogCompletionCount = (log) => {
      let count = 0;
      if (log.fajr) count++;
      if (log.zuhr) count++;
      if (log.asr) count++;
      if (log.maghrib) count++;
      if (log.isha) count++;
      return count;
    };

    // Calculate current active streak starting from today Date
    const todayTime = todayDate.getTime();
    
    // Check if we have completed all 5 prayers today
    const todayLog = allLogsDesc.find(l => new Date(l.date).getTime() === todayTime);
    if (todayLog && getLogCompletionCount(todayLog) === 5) {
      currentStreakDays = 1;
      console.log(`[getMonthlyNamazStats] Today is fully complete (5/5). Starting streak count = 1`);
    } else {
      console.log(`[getMonthlyNamazStats] Today is not fully complete yet. Checking from yesterday backwards.`);
    }

    // Check backwards starting from yesterday
    let prevDateTime = todayTime - msInDay;
    let keepChecking = true;

    while (keepChecking) {
      const prevLog = allLogsDesc.find(l => new Date(l.date).getTime() === prevDateTime);
      if (prevLog && getLogCompletionCount(prevLog) === 5) {
        currentStreakDays++;
        console.log(`[getMonthlyNamazStats] Date ${new Date(prevDateTime).toLocaleDateString('sv-SE')} is complete. Streak count = ${currentStreakDays}`);
        prevDateTime -= msInDay;
      } else {
        // Streak broken at this date
        console.log(`[getMonthlyNamazStats] Streak broken at ${new Date(prevDateTime).toLocaleDateString('sv-SE')} (either missing log or < 5 completed)`);
        keepChecking = false;
      }
    }

    console.log(`[getMonthlyNamazStats] Calculated stats - totalCompleted: ${totalPrayersCompleted}, fullDaysStreak: ${currentStreakDays}`);

    res.json({ 
      success: true, 
      data: {
        totalCompleted: totalPrayersCompleted,
        fullDaysStreak: currentStreakDays
      } 
    });
  } catch (error) {
    console.error(`[getMonthlyNamazStats] Error:`, error.message);
    res.status(500).json({ success: false, error: error.message });
  }
};

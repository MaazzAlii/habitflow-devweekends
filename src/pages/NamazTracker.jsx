import { useState, useEffect } from 'react';
import { Moon, CheckCircle, Circle, Trophy, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../services/api';

const initialPrayers = [
  { id: 'fajr', name: 'Fajr', time: 'Dawn', completed: false },
  { id: 'zuhr', name: 'Zuhr', time: 'Midday', completed: false },
  { id: 'asr', name: 'Asr', time: 'Afternoon', completed: false },
  { id: 'maghrib', name: 'Maghrib', time: 'Sunset', completed: false },
  { id: 'isha', name: 'Isha', time: 'Night', completed: false },
];

const NamazTracker = () => {
  const { refreshGamification } = useAuth();
  const [prayers, setPrayers] = useState(initialPrayers);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCompleted: 0,
    fullDaysStreak: 0,
    currentMonth: new Date().toLocaleString('default', { month: 'long', year: 'numeric' })
  });
  
  const getLocalDateString = () => {
    const localDate = new Date().toLocaleDateString('sv-SE'); // returns YYYY-MM-DD
    console.log(`[Namaz Tracker UI] Computed local date string: ${localDate}`);
    return localDate;
  };

  useEffect(() => {
    console.log('[Namaz Tracker UI] Mounted. Initializing data fetch...');
    fetchNamazData();
  }, []);

  const fetchNamazData = async () => {
    const localDate = getLocalDateString();
    try {
      setLoading(true);
      console.log(`[Namaz Tracker UI] fetchNamazData starting. Requesting /namaz/today?date=${localDate} and /namaz/monthly?date=${localDate}`);
      
      const [todayRes, monthlyRes] = await Promise.all([
        api.get(`/namaz/today?date=${localDate}`),
        api.get(`/namaz/monthly?date=${localDate}`)
      ]);

      console.log('[Namaz Tracker UI] Today API raw response:', todayRes.data);
      console.log('[Namaz Tracker UI] Monthly API raw response:', monthlyRes.data);

      if (todayRes.data.success) {
        const todayData = todayRes.data.data;
        console.log('[Namaz Tracker UI] Successfully fetched today\'s prayers:', todayData);
        setPrayers(prev => prev.map(p => ({
          ...p,
          completed: todayData[p.id] || false
        })));
      } else {
        console.error('[Namaz Tracker UI] Today API returned success=false:', todayRes.data);
      }

      if (monthlyRes.data.success) {
        console.log('[Namaz Tracker UI] Successfully fetched monthly stats:', monthlyRes.data.data);
        setStats(prev => ({ ...prev, ...monthlyRes.data.data }));
      } else {
        console.error('[Namaz Tracker UI] Monthly API returned success=false:', monthlyRes.data);
      }
    } catch (error) {
      toast.error('Failed to load prayer data');
      console.error('[Namaz Tracker UI] Error during fetchNamazData:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePrayer = async (id) => {
    const localDate = getLocalDateString();
    const prayerToUpdate = prayers.find(p => p.id === id);
    if (!prayerToUpdate) {
      console.warn(`[Namaz Tracker UI] togglePrayer: Prayer with ID ${id} not found in state.`);
      return;
    }
    
    const completed = !prayerToUpdate.completed;
    console.log(`[Namaz Tracker UI] Toggling prayer: ${prayerToUpdate.name} (${id}) from ${prayerToUpdate.completed} to ${completed}`);

    // OPTIMISTIC UPDATE: Update UI instantly
    console.log(`[Namaz Tracker UI] Optimistically setting ${id} completed = ${completed} in state`);
    setPrayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, completed } : p))
    );

    try {
      console.log(`[Namaz Tracker UI] Sending POST /namaz/log payload:`, { prayer: id, completed, date: localDate });
      const response = await api.post('/namaz/log', { prayer: id, completed, date: localDate });
      
      console.log(`[Namaz Tracker UI] POST /namaz/log successful response:`, response.data);

      if (completed) {
        toast.success(`${prayerToUpdate.name} marked as completed!`);
      } else {
        toast.success(`${prayerToUpdate.name} unmarked.`);
      }

      // Refetch stats to keep streak and progress counts in sync
      console.log(`[Namaz Tracker UI] Fetching updated stats for date: ${localDate}`);
      const monthlyRes = await api.get(`/namaz/monthly?date=${localDate}`);
      console.log(`[Namaz Tracker UI] Refetched stats response:`, monthlyRes.data);
      
      if (monthlyRes.data.success) {
        setStats((prev) => ({ ...prev, ...monthlyRes.data.data }));
      }
      
      if (completed) {
        console.log('[Namaz Tracker UI] Refreshing gamification / user level information');
        refreshGamification();
      }
    } catch (error) {
      toast.error('Failed to update prayer');
      console.error('[Namaz Tracker UI] Error while saving prayer toggle:', error);
      
      // ROLLBACK: Reset UI state on failure
      console.warn(`[Namaz Tracker UI] POST failed. Rolling back toggle for ${id} to completed = ${!completed}`);
      setPrayers((prev) =>
        prev.map((p) => (p.id === id ? { ...p, completed: !completed } : p))
      );
    }
  };

  const completedCount = prayers.filter(p => p.completed).length;
  
  // Dynamic percentage calculation
  const daysPassed = new Date().getDate();
  const totalPossibleMonth = daysPassed * 5;
  const percentage = totalPossibleMonth > 0 ? Math.round((stats.totalCompleted / totalPossibleMonth) * 100) : 0;
  const safePercentage = percentage > 100 ? 100 : percentage;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Moon className="text-emerald-600 mr-2" size={28} />
            Namaz Tracker
          </h1>
          <p className="text-gray-600 mt-1">Track your daily 5 prayers.</p>
        </div>
        <div className="bg-white rounded-full px-4 py-2 shadow-sm border border-gray-100 flex items-center">
          <Calendar className="text-gray-400 mr-2" size={18} />
          <span className="font-medium text-gray-700">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Tracker Area - Takes 2 columns on desktop */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-800">Today's Prayers</h2>
              <span className="bg-emerald-100 text-emerald-800 text-sm font-medium px-3 py-1 rounded-full">
                {completedCount}/5 Completed
              </span>
            </div>
            
            {loading ? (
              <div className="flex justify-center p-8"><span className="text-gray-500">Loading prayers...</span></div>
            ) : (
              <div className="space-y-3">
                {prayers.map((prayer) => (
                  <div 
                    key={prayer.id}
                    onClick={() => togglePrayer(prayer.id)}
                    className={`flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all border ${
                      prayer.completed 
                        ? 'bg-emerald-50 border-emerald-200 shadow-sm' 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div>
                      <h3 className={`text-lg font-bold ${prayer.completed ? 'text-emerald-800' : 'text-gray-800'}`}>
                        {prayer.name}
                      </h3>
                      <p className={`text-sm ${prayer.completed ? 'text-emerald-600/80' : 'text-gray-500'}`}>
                        {prayer.time}
                      </p>
                    </div>
                    
                    <div className="flex-shrink-0">
                      {prayer.completed ? (
                        <CheckCircle className="text-emerald-600" size={32} />
                      ) : (
                        <Circle className="text-gray-400" size={32} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Space - Stats */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-4">
              <Trophy size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">{stats.fullDaysStreak} Days</h3>
            <p className="text-gray-500 text-sm font-medium uppercase tracking-wider mt-1">Current Streak</p>
            <p className="text-xs text-gray-400 mt-4 px-4">Consecutive days of completing all 5 prayers.</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">{stats.currentMonth} Stats</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Total Prayers Read</span>
                <span className="font-bold text-gray-900">{stats.totalCompleted}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-gray-600">Avg Prayers / Day</span>
                <span className="font-bold text-emerald-700 text-lg">
                  {new Date().getDate() > 0 ? (stats.totalCompleted / new Date().getDate()).toFixed(1) : '0'}
                  <span className="text-sm font-normal text-gray-500 ml-1">/ 5</span>
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Completion Rate</span>
                <span className="font-bold text-gray-900">
                  {safePercentage}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NamazTracker;

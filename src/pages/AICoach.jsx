import { useState, useEffect } from 'react';
import { BarChart2, Zap, Activity, Clock, Moon } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import AIInsightsCard from '../components/aiCoach/AIInsightsCard';

const AICoach = () => {
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    const requestTimestamp = new Date().toISOString();
    console.log(`[AI Coach Frontend] [${requestTimestamp}] Triggering AI Insight Generation...`);
    console.log(`[AI Coach Frontend] [${requestTimestamp}] Request URL: /api/ai/insights`);
    console.log(`[AI Coach Frontend] [${requestTimestamp}] Request Method: POST`);

    try {
      const res = await api.post('/ai/insights');
      const responseTimestamp = new Date().toISOString();
      console.log(`[AI Coach Frontend] [${responseTimestamp}] AI Insight Response Received!`);
      console.log(`[AI Coach Frontend] [${responseTimestamp}] Response Status:`, res.status);
      console.log(`[AI Coach Frontend] [${responseTimestamp}] Full Response JSON:`, JSON.stringify(res.data, null, 2));

      // Task 5: Ensure frontend reads response.data.insights
      if (res.data && res.data.success) {
        if (res.data.insights) {
          console.log(`[AI Coach Frontend] [${responseTimestamp}] Successfully loaded insights from response.data.insights:`, res.data.insights);
          setInsights(res.data.insights);
        } else {
          console.error(`[AI Coach Frontend] [${responseTimestamp}] Error: "insights" key is missing in res.data`, res.data);
          setError('Response missing insights data');
          toast.error('Response structure incorrect');
        }
      } else {
        console.error(`[AI Coach Frontend] [${responseTimestamp}] Error: success field is false or res.data is null`, res.data);
        setError('Failed response status from server');
        toast.error('Failed to generate insights');
      }
    } catch (e) {
      const errorTimestamp = new Date().toISOString();
      console.error(`[AI Coach Frontend] [${errorTimestamp}] Caught error during generateInsights API call:`);
      console.error(`[AI Coach Frontend] [${errorTimestamp}] Error message:`, e.message);
      if (e.response) {
        console.error(`[AI Coach Frontend] [${errorTimestamp}] Axios Error Response Status:`, e.response.status);
        console.error(`[AI Coach Frontend] [${errorTimestamp}] Axios Error Response Data:`, JSON.stringify(e.response.data, null, 2));
        console.error(`[AI Coach Frontend] [${errorTimestamp}] Axios Error Response Headers:`, e.response.headers);
      } else if (e.request) {
        console.error(`[AI Coach Frontend] [${errorTimestamp}] Axios Error Request (no response):`, e.request);
      }
      
      setError(e?.response?.data?.error || e.message || 'Failed to generate insights');
      toast.error('Failed to generate AI insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Optionally fetch last saved insight on mount (not implemented yet)
  }, []);

  return (
    <div className="space-y-8 pb-10 max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-start justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-[#dadce0]">
        <div>
          <h1 className="text-2xl font-bold text-[#202124] flex items-center">
            <Zap className="text-[#1a73e8] mr-3" size={26} /> AI Productivity Coach
          </h1>
          <p className="text-[#5f6368] mt-1 ml-10">Get personalized, actionable guidance for improving focus and consistency.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={generate} disabled={loading}
            className="flex items-center gap-2 bg-[#1967d2] hover:bg-[#174ea6] text-white font-semibold px-5 py-2.5 rounded-full transition-all hover:shadow-lg disabled:opacity-50">
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : (
              <Zap size={16} />
            )}
            Generate Insights
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <AIInsightsCard title="Weekly Summary" loading={loading}>
            <p className="text-sm text-[#3c4043]">{insights?.summary || 'No insights yet. Click Generate Insights to analyze your last 7 days.'}</p>
          </AIInsightsCard>

          <AIInsightsCard title="Recommendations" loading={loading}>
            {insights?.recommendations ? (
              <ul className="list-disc pl-5 text-sm text-[#3c4043] space-y-2">
                {insights.recommendations.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-[#3c4043]">No recommendations yet.</p>
            )}
          </AIInsightsCard>

          <AIInsightsCard title="Motivation" loading={loading}>
            <p className="text-sm italic text-[#2a2a2a]">{insights?.motivation || 'Stay consistent — small steps compound over time.'}</p>
          </AIInsightsCard>
        </div>

        <div className="space-y-4">
          <AIInsightsCard title="Strengths" loading={loading}>
            {insights?.strengths ? (
              <ul className="list-disc pl-5 text-sm text-[#3c4043] space-y-2">
                {insights.strengths.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-[#3c4043]">No strengths detected yet.</p>
            )}
          </AIInsightsCard>

          <AIInsightsCard title="Weaknesses" loading={loading}>
            {insights?.weaknesses ? (
              <ul className="list-disc pl-5 text-sm text-[#3c4043] space-y-2">
                {insights.weaknesses.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            ) : (
              <p className="text-sm text-[#3c4043]">No weaknesses detected yet.</p>
            )}
          </AIInsightsCard>

          <AIInsightsCard title="AI Score" loading={loading}>
            <div className="flex items-center justify-center">
              <div className="text-4xl font-bold text-[#1a73e8]">{insights?.aiScore ?? '—'}</div>
            </div>
          </AIInsightsCard>
        </div>
      </div>

      {error && (
        <div className="text-red-600 font-medium p-4 bg-red-50 rounded-2xl border border-red-200">{error}</div>
      )}
    </div>
  );
};

export default AICoach;

import axios from 'axios';
import TodoTask from '../models/TodoTask.js';
import ExerciseLog from '../models/ExerciseLog.js';
import WorkSession from '../models/WorkSession.js';
import NamazLog from '../models/NamazLog.js';
import AiInsight from '../models/AiInsight.js';

// Helper to get date X days ago
const daysAgo = (days) => {
  const d = new Date();
  d.setHours(0,0,0,0);
  d.setDate(d.getDate() - days);
  return d;
};

// Helper to repair and parse JSON from the AI response
const repairAndParseJSON = (text) => {
  console.log('[AI Service] Starting JSON parse and repair helper...');
  if (!text || typeof text !== 'string') {
    throw new Error('Input is empty or not a string');
  }

  let cleaned = text.trim();

  // 1. Strip markdown codeblock surrounds if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  }

  // 2. Try simple parse first
  try {
    const parsed = JSON.parse(cleaned);
    console.log('[AI Service] Direct JSON parse succeeded');
    return parsed;
  } catch (e) {
    console.warn('[AI Service] Direct JSON parse failed:', e.message);
  }

  // 3. Extract JSON object using regex brace matcher
  try {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      console.log('[AI Service] Found JSON-like braces, attempting to extract and parse');
      const extracted = match[0];
      const parsed = JSON.parse(extracted);
      console.log('[AI Service] Extraction JSON parse succeeded');
      return parsed;
    }
  } catch (e) {
    console.warn('[AI Service] Extraction JSON parse failed:', e.message);
  }

  // 4. Try manual replacement repair for trailing commas
  try {
    let repaired = cleaned;
    const match = repaired.match(/\{[\s\S]*\}/);
    if (match) {
      repaired = match[0];
    }
    
    // Remove trailing commas before closing braces/brackets
    repaired = repaired.replace(/,\s*([\]}])/g, '$1');
    
    const parsed = JSON.parse(repaired);
    console.log('[AI Service] Repaired JSON parse succeeded');
    return parsed;
  } catch (e) {
    console.warn('[AI Service] JSON repair attempts failed:', e.message);
  }

  throw new Error('All JSON parsing and repair attempts failed');
};

// Helper to ensure the result matches the required schema
const ensureStructure = (parsed, rawText = '') => {
  console.log('[AI Service] Ensuring correct structure of insights object');
  
  const fallback = {
    summary: "Great job working on your habits. Keep striving for daily progress!",
    strengths: ["Consistency in logging activity"],
    weaknesses: ["Areas of exercise or deep work can be optimized"],
    recommendations: ["Set daily reminders for workouts", "Plan focus blocks for deep work"],
    motivation: "Small actions done daily lead to massive success.",
    aiScore: 75
  };

  if (!parsed || typeof parsed !== 'object') {
    console.warn('[AI Service] Parsed result is not an object, using fallback structure');
    if (rawText) {
      fallback.summary = rawText.substring(0, 300);
    }
    return fallback;
  }

  // Map fields with fallback values
  const summary = parsed.summary || parsed.raw || parsed.text || fallback.summary;
  
  let strengths = parsed.strengths || parsed.strength;
  if (!Array.isArray(strengths)) {
    strengths = typeof strengths === 'string' ? [strengths] : fallback.strengths;
  }

  let weaknesses = parsed.weaknesses || parsed.weakness;
  if (!Array.isArray(weaknesses)) {
    weaknesses = typeof weaknesses === 'string' ? [weaknesses] : fallback.weaknesses;
  }

  // Map recommendations / suggestions
  let recommendations = parsed.recommendations || parsed.suggestions || parsed.suggestion || parsed.advice;
  if (!Array.isArray(recommendations)) {
    recommendations = typeof recommendations === 'string' ? [recommendations] : fallback.recommendations;
  }

  const motivation = parsed.motivation || parsed.motivationalQuote || fallback.motivation;

  // Map score / aiScore
  let aiScore = parsed.aiScore !== undefined ? parsed.aiScore : (parsed.score !== undefined ? parsed.score : fallback.aiScore);
  aiScore = Number(aiScore);
  if (isNaN(aiScore)) {
    aiScore = fallback.aiScore;
  }

  return {
    summary,
    strengths,
    weaknesses,
    recommendations,
    motivation,
    aiScore
  };
};

// Build a prompt summarizing user activity in the last 7 days
export const generateInsightsForUser = async (userId) => {
  console.log('[AI Service] Starting insights generation for userId:', userId);
  
  // Gather simple aggregates from the DB
  const weekAgo = daysAgo(7);

  const totalTasks = await TodoTask.countDocuments({ userId });
  const completedTasksWeek = await TodoTask.countDocuments({ userId, completedAt: { $gte: weekAgo } });

  const exerciseCountWeek = await ExerciseLog.countDocuments({ userId, date: { $gte: weekAgo } });
  const exerciseMinutesWeekAgg = await ExerciseLog.aggregate([
    { $match: { userId, date: { $gte: weekAgo } } },
    { $group: { _id: null, total: { $sum: '$duration' } } }
  ]);
  const exerciseMinutesWeek = (exerciseMinutesWeekAgg[0] && exerciseMinutesWeekAgg[0].total) || 0;

  const workSessions = await WorkSession.find({ userId, startTime: { $gte: weekAgo } });
  let totalWorkMinutes = 0;
  workSessions.forEach(s => { totalWorkMinutes += (s.duration || 0); });

  const namazLogs = await NamazLog.find({ userId, date: { $gte: weekAgo } });
  // compute prayer consistency as percentage of prayers completed out of possible (5 * days)
  let completedPrayers = 0;
  namazLogs.forEach(n => {
    completedPrayers += (n.fajr ? 1 : 0) + (n.zuhr ? 1 : 0) + (n.asr ? 1 : 0) + (n.maghrib ? 1 : 0) + (n.isha ? 1 : 0);
  });
  const possiblePrayers = 5 * 7; // 7-day window
  const prayerPercent = Math.round((completedPrayers / possiblePrayers) * 100);

  console.log('[AI Service] User activity data gathered:', {
    totalTasks,
    completedTasksWeek,
    exerciseCountWeek,
    exerciseMinutesWeek,
    totalWorkMinutes,
    prayerPercent
  });

  const systemMessage = `You are an AI productivity coach.
Return ONLY valid JSON.
Do not include markdown.
Do not include explanation text.

Required format:
{
  "summary": "",
  "strengths": [],
  "weaknesses": [],
  "recommendations": [],
  "motivation": "",
  "aiScore": 0
}`;

  const userMessage = `Analyze the user's last 7 days of activity and generate the AI coaching insights JSON.

User Activity Data:
- Total tasks: ${totalTasks}
- Tasks completed in last 7 days: ${completedTasksWeek}
- Exercise sessions in last 7 days: ${exerciseCountWeek} (total minutes: ${exerciseMinutesWeek})
- Deep work total minutes in last 7 days: ${totalWorkMinutes}
- Prayer consistency (last 7 days): ${prayerPercent}%

Ensure you output EXACTLY the required JSON structure. Use actionable coaching advice in recommendations, identify actual strengths and weaknesses based on the data, and provide an aiScore (from 0 to 100) reflecting their consistency.`;

  // Send to Mistral API
  const apiKey = process.env.MISTRAL_API_KEY;
  const apiUrl = 'https://api.mistral.ai/v1/chat/completions';

  if (!apiKey) {
    console.error('[AI Service] MISTRAL_API_KEY is not set in environment');
    throw new Error('MISTRAL_API_KEY is not set in environment');
  }

  console.log('[AI Service] Using Mistral API endpoint:', apiUrl);
  console.log('[AI Service] API Key loaded (length:', apiKey.length, ')');
  console.log('[AI Service] Generated system message prompt:\n', systemMessage);
  console.log('[AI Service] Generated user message prompt:\n', userMessage);

  try {
    const requestBody = {
      model: 'mistral-small-latest',
      messages: [
        {
          role: 'system',
          content: systemMessage
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
      max_tokens: 500,
      temperature: 0.6
    };

    console.log('[AI Service] Sending request to Mistral API...');
    console.log('[AI Service] Request model:', requestBody.model);
    console.log('[AI Service] Request body:', JSON.stringify(requestBody, null, 2));

    const resp = await axios.post(apiUrl, requestBody, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    console.log('[AI Service] Mistral API response received');
    console.log('[AI Service] Response status:', resp.status);
    console.log('[AI Service] Response data keys:', Object.keys(resp.data));

    // Parse response using correct Mistral chat/completions format
    let aiText = '';
    if (resp.data?.choices && resp.data.choices[0]?.message?.content) {
      aiText = resp.data.choices[0].message.content;
      console.log('[AI Service] Extracted raw content from choices[0].message.content:', aiText);
    } else {
      console.error('[AI Service] Unexpected response structure:', JSON.stringify(resp.data));
      throw new Error(`Unexpected Mistral API response structure: ${JSON.stringify(resp.data)}`);
    }

    console.log('[AI Service] Raw AI response text length:', aiText.length);
    console.log('[AI Service] Raw AI response:', aiText);

    // Try to parse JSON from aiText with robust repair
    let parsedRaw = null;
    try {
      parsedRaw = repairAndParseJSON(aiText);
      console.log('[AI Service] Successfully parsed/repaired JSON response');
    } catch (parseError) {
      console.error('[AI Service] JSON parsing failed completely. Error:', parseError.message);
      console.error('[AI Service] Original text was:', aiText);
      // parsedRaw will remain null, and ensureStructure will handle the fallback
    }

    // Ensure the final structure matches the exact schema required
    const validatedInsights = ensureStructure(parsedRaw, aiText);
    console.log('[AI Service] Final parsed & validated AI insights structure:', JSON.stringify(validatedInsights, null, 2));

    // Save to DB (bonus) - keep record. Try/catch to ensure we still return insights on failure
    try {
      console.log('[AI Service] Attempting to save insights to MongoDB database...');
      const dbSaveResult = await AiInsight.create({ userId, insight: validatedInsights });
      console.log('[AI Service] Successfully saved insight to database. ID:', dbSaveResult._id);
    } catch (dbError) {
      console.error('[AI Service] MongoDB save failed! (Request will NOT fail). Error details:');
      console.error('[AI Service] MongoDB Error message:', dbError.message);
      console.error('[AI Service] MongoDB Full error object:', dbError);
    }

    return validatedInsights;
  } catch (error) {
    console.error('[AI Service] Fatal Error inside aiService:');
    console.error('[AI Service] Error message:', error.message);
    console.error('[AI Service] Error stack:', error.stack);
    if (error.response) {
      console.error('[AI Service] Response status:', error.response.status);
      console.error('[AI Service] Response data:', JSON.stringify(error.response.data));
      console.error('[AI Service] Response headers:', error.response.headers);
    }
    if (error.request && !error.response) {
      console.error('[AI Service] No response received from Mistral - network error');
    }
    throw error;
  }
};

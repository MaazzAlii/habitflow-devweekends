import * as aiService from '../services/aiService.js';

// Controller: Generate AI insights for authenticated user
export const generateInsights = async (req, res) => {
  const timestamp = new Date().toISOString();
  try {
    const userId = req.userId;
    console.log(`[AI Controller] [${timestamp}] Incoming request to generate insights`);
    console.log(`[AI Controller] [${timestamp}] User ID:`, userId);
    console.log(`[AI Controller] [${timestamp}] Request headers:`, {
      'content-type': req.headers['content-type'],
      'authorization': req.headers.authorization ? 'Bearer ***' : 'missing',
      'user-agent': req.headers['user-agent']
    });
    
    const result = await aiService.generateInsightsForUser(userId);
    
    console.log(`[AI Controller] [${timestamp}] Successfully generated insights`);
    console.log(`[AI Controller] [${timestamp}] Parsed insights content being returned:`, JSON.stringify(result, null, 2));
    
    // Task 4: Verify backend returns EXACT structure: { success: true, insights: { ... } }
    return res.json({ success: true, insights: result });
  } catch (error) {
    const errorTimestamp = new Date().toISOString();
    console.error(`[AI Controller] [${errorTimestamp}] Error during insight generation:`);
    console.error(`[AI Controller] [${errorTimestamp}] Error message:`, error.message);
    console.error(`[AI Controller] [${errorTimestamp}] Full error stack:`, error.stack);
    console.error(`[AI Controller] [${errorTimestamp}] Full error object:`, JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
    
    const errorMessage = error.message || 'Failed to generate insights';
    return res.status(500).json({ 
      success: false, 
      error: errorMessage,
      details: error.response?.data || null
    });
  }
};

import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { generateInsights } from '../controllers/aiController.js';

const router = express.Router();

// POST /api/ai/insights
router.post('/insights', requireAuth, generateInsights);

export default router;

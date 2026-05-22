import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import { initDb } from './utils/db.js';
import { errorHandler } from './middleware/errorHandler.js';

// Route imports
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import habitRoutes from './routes/habits.js';
import namazRoutes from './routes/namaz.js';
import workRoutes from './routes/work.js';
import exerciseRoutes from './routes/exercise.js';

import analyticsRoutes from './routes/analytics.js';
import todoRoutes from './routes/todo.js';
import exportRoutes from './routes/export.js';
import gamificationRoutes from './routes/gamification.js';
import aiRoutes from './routes/ai.js';

import path from 'path';

// Enhanced environment loading with logging
console.log('[Server Init] Loading environment variables');
dotenv.config({ path: path.join(process.cwd(), '..', '.env') });
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.join(process.cwd(), '.env') });
}

// Log environment status
console.log('[Server Init] Environment variables loaded:');
console.log('[Server Init] - PORT:', process.env.PORT || 'not set');
console.log('[Server Init] - MONGODB_URI:', process.env.MONGODB_URI ? 'loaded' : 'NOT SET');
console.log('[Server Init] - JWT_SECRET:', process.env.JWT_SECRET ? 'loaded' : 'NOT SET');
console.log('[Server Init] - MISTRAL_API_KEY:', process.env.MISTRAL_API_KEY ? `loaded (length: ${process.env.MISTRAL_API_KEY.length})` : 'NOT SET - ⚠️ AI FEATURES WILL NOT WORK');
console.log('[Server Init] - FRONTEND_URL:', process.env.FRONTEND_URL || 'not set');
console.log('[Server Init] - NODE_ENV:', process.env.NODE_ENV || 'development');

const app = express();

// Initialize Database connection
initDb()
  .then(() => {
    console.log('MongoDB Database initialized successfully.');
  })
  .catch((error) => {
    console.error('Failed to initialize MongoDB database:', error.message);
    process.exit(1);
  });

// Middleware
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl)
    if (!origin) return callback(null, true);
    // Allow any localhost port in development
    if (/^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    // Allow configured FRONTEND_URL in production
    if (origin === process.env.FRONTEND_URL) {
      return callback(null, true);
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());

// Serve frontend in production
const __dirname = path.resolve();
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../dist', 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.send('HabitFlow API is running.');
  });
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: 'connected' });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/namaz', namazRoutes);
app.use('/api/work', workRoutes);
app.use('/api/exercise', exerciseRoutes);

app.use('/api/analytics', analyticsRoutes);
app.use('/api/todo', todoRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/test-mistral', async (req, res) => {
  try {
    const apiKey = process.env.MISTRAL_API_KEY;
    console.log('[Test Route] Testing Mistral API connection');
    console.log('[Test Route] API Key loaded (length:', apiKey ? apiKey.length : 0, ')');
    
    if (!apiKey) {
      return res.status(400).json({ 
        error: 'MISTRAL_API_KEY not set', 
        env_loaded: Object.keys(process.env).filter(k => k.includes('MISTRAL'))
      });
    }

    const testMessage = 'Say hello briefly in one sentence.';
    console.log('[Test Route] Sending test request to Mistral API');

    const response = await import('axios').then(m => m.default).then(axios => 
      axios.post('https://api.mistral.ai/v1/chat/completions', {
        model: 'mistral-small-latest',
        messages: [{ role: 'user', content: testMessage }],
        max_tokens: 100,
        temperature: 0.7
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      })
    );

    console.log('[Test Route] Mistral API response received');
    console.log('[Test Route] Response status:', response.status);
    
    const content = response.data?.choices?.[0]?.message?.content || 'No content';
    
    return res.json({ 
      success: true, 
      message: 'Mistral API connection working',
      mistral_response: content,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('[Test Route] Mistral API error:', error.message);
    if (error.response) {
      console.error('[Test Route] Response status:', error.response.status);
      console.error('[Test Route] Response data:', error.response.data);
    }
    
    return res.status(500).json({ 
      error: 'Mistral API test failed',
      message: error.message,
      details: error.response?.data || null
    });
  }
});

app.get('/api/test-users', async (req, res) => {
  try {
    const { default: User } = await import('./models/User.js');
    const users = await User.find();
    res.json(users);
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server
if (process.env.NODE_ENV !== 'production' || process.env.RUN_LOCAL === 'true') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;

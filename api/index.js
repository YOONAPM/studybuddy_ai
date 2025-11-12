// Vercel Serverless Function Entry Point
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('../backend/src/config/database');

const app = express();

// CORS 설정
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB 연결 (한 번만)
let isConnected = false;

const connectToDatabase = async () => {
  if (isConnected) {
    return;
  }
  try {
    await connectDB();
    isConnected = true;
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

// 기본 라우트
app.get('/', (req, res) => {
  res.json({
    message: 'StudyBuddy AI API Server',
    version: '1.0.0',
    status: 'running'
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    env: {
      nodeEnv: process.env.NODE_ENV,
      hasMongoDB: !!process.env.MONGODB_URI,
      hasJWT: !!process.env.JWT_SECRET
    }
  });
});

app.get('/api/v1/test', (req, res) => {
  res.json({
    message: 'API v1 is working',
    timestamp: new Date().toISOString()
  });
});

// API 라우트 로드
try {
  app.use('/api/v1/auth', require('../backend/src/routes/auth'));
  app.use('/api/v1/study-plans', require('../backend/src/routes/studyPlan'));
  app.use('/api/v1/study-records', require('../backend/src/routes/studyRecord'));
  app.use('/api/v1/ai-coaching', require('../backend/src/routes/aiCoaching'));
  app.use('/api/v1/life-records', require('../backend/src/routes/lifeRecord'));
  app.use('/api/v1/focus-sessions', require('../backend/src/routes/focus'));
  app.use('/api/v1/community', require('../backend/src/routes/community'));
  app.use('/api/v1/achievements', require('../backend/src/routes/achievements'));
  console.log('All routes loaded successfully');
} catch (error) {
  console.error('Error loading routes:', error);
}

// 404 핸들러
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

// 에러 핸들링
app.use((err, req, res, next) => {
  console.error('Error occurred:', err);

  // 항상 JSON 응답 보장
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Vercel Serverless Handler
module.exports = async (req, res) => {
  try {
    await connectToDatabase();
    return app(req, res);
  } catch (error) {
    console.error('Serverless handler error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server initialization error',
      error: error.message
    });
  }
};

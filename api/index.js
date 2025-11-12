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
    timestamp: new Date().toISOString()
  });
});

// API 라우트
app.use('/api/v1/auth', require('../backend/src/routes/auth'));
app.use('/api/v1/study-plans', require('../backend/src/routes/studyPlan'));
app.use('/api/v1/study-records', require('../backend/src/routes/studyRecord'));
app.use('/api/v1/ai-coaching', require('../backend/src/routes/aiCoaching'));
app.use('/api/v1/life-records', require('../backend/src/routes/lifeRecord'));
app.use('/api/v1/focus-sessions', require('../backend/src/routes/focus'));
app.use('/api/v1/community', require('../backend/src/routes/community'));
app.use('/api/v1/achievements', require('../backend/src/routes/achievements'));

// 에러 핸들링
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Vercel Serverless Handler
module.exports = async (req, res) => {
  await connectToDatabase();
  return app(req, res);
};

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// 미들웨어 설정
app.use(cors({
  origin: (origin, callback) => {
    // 기본값: localhost 포트들과 와일드카드 지원
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['*'];

    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) return callback(null, true);

    // Allow all origins if * is set
    if (allowedOrigins.includes('*')) return callback(null, true);

    // Check if origin is in allowed list (flexible matching)
    if (allowedOrigins.some(allowed => origin.includes(allowed.trim()))) {
      return callback(null, true);
    }

    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
  preflightContinue: false
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 기본 라우트
app.get('/', (req, res) => {
  res.json({
    message: 'StudyBuddy AI API Server',
    version: '1.0.0',
    status: 'running'
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API 라우트
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/study-plans', require('./routes/studyPlan'));
app.use('/api/v1/study-records', require('./routes/studyRecord'));
app.use('/api/v1/ai-coaching', require('./routes/aiCoaching'));
app.use('/api/v1/focus-sessions', require('./routes/focus'));
app.use('/api/v1/life-records', require('./routes/lifeRecord'));
app.use('/api/v1/community', require('./routes/community'));
app.use('/api/v1/achievements', require('./routes/achievements'));

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 서버 시작
const startServer = async () => {
  try {
    // MongoDB 연결
    await connectDB();

    // 서버 시작
    app.listen(PORT, () => {
      console.info(`Server running on port ${PORT}`);
      console.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.info(`API URL: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// 테스트 환경이 아니고, 직접 실행될 때만 서버 자동 시작
// Vercel Serverless 환경에서는 app.listen()을 호출하지 않음
if (process.env.NODE_ENV !== 'test' && require.main === module) {
  startServer();
}

module.exports = app;

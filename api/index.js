// Vercel Serverless Function Entry Point
require('dotenv').config();
const connectDB = require('../backend/src/config/database');

// MongoDB 연결 캐싱
let isConnected = false;

const handler = async (req, res) => {
  // MongoDB 연결 (한 번만)
  if (!isConnected) {
    try {
      await connectDB();
      isConnected = true;
      console.log('MongoDB connected in serverless');
    } catch (error) {
      console.error('MongoDB connection error:', error);
    }
  }

  // Express app 가져오기
  const app = require('../backend/src/server');

  // Express app 실행
  return app(req, res);
};

module.exports = handler;

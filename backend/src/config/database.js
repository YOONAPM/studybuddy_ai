const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studybuddy';

    await mongoose.connect(mongoURI, {
      // MongoDB 연결 옵션
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    });

    console.info(`MongoDB connected: ${mongoose.connection.host}`);

    // 연결 이벤트 핸들러
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    // 프로세스 종료 시 DB 연결 종료
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.info('MongoDB connection closed due to app termination');
      process.exit(0);
    });

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

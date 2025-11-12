const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

// 테스트 시작 전 실행
beforeAll(async () => {
  try {
    // 기존 연결이 있으면 닫기
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    // MongoDB Memory Server 시작 (in-memory database)
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // MongoDB 연결
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });

    console.log('✓ Test database connected');
  } catch (error) {
    console.error('Failed to connect to test database:', error);
    throw error;
  }
});

// 각 테스트 후 데이터 정리
afterEach(async () => {
  try {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  } catch (error) {
    console.error('Failed to clean database:', error);
  }
});

// 모든 테스트 완료 후 실행
afterAll(async () => {
  try {
    // MongoDB 연결 닫기
    await mongoose.disconnect();

    // MongoDB Memory Server 종료
    if (mongoServer) {
      await mongoServer.stop();
    }

    console.log('✓ Test database disconnected');
  } catch (error) {
    console.error('Failed to disconnect test database:', error);
  }
});

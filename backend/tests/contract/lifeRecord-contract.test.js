const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/middleware/auth');

describe('Life Record API Contract Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // 테스트용 사용자 생성
    const user = new User({
      email: 'life-test@example.com',
      password: 'password123',
      name: '생활기록테스트'
    });
    await user.save();
    userId = user._id;
    authToken = generateToken(userId);
  });

  describe('POST /api/v1/life-records', () => {
    it('should return 201 with created sleep record', async () => {
      const response = await request(app)
        .post('/api/v1/life-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          type: 'sleep',
          date: '2024-01-01',
          duration: 7.5,
          quality: 4,
          notes: '잘 잤음'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('record');
      expect(response.body.record).toHaveProperty('_id');
      expect(response.body.record).toHaveProperty('type', 'sleep');
      expect(response.body.record).toHaveProperty('duration', 7.5);
      expect(response.body.record).toHaveProperty('quality', 4);
    });

    it('should return 201 with created meal record', async () => {
      const response = await request(app)
        .post('/api/v1/life-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          type: 'meal',
          date: '2024-01-01',
          mealType: 'breakfast',
          quality: 5,
          notes: '영양가 있는 아침'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.record).toHaveProperty('type', 'meal');
      expect(response.body.record).toHaveProperty('mealType', 'breakfast');
    });

    it('should return 201 with created exercise record', async () => {
      const response = await request(app)
        .post('/api/v1/life-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          type: 'exercise',
          date: '2024-01-01',
          duration: 1.0,
          exerciseType: 'running',
          intensity: 3,
          notes: '가볍게 조깅'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.record).toHaveProperty('type', 'exercise');
      expect(response.body.record).toHaveProperty('exerciseType', 'running');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/life-records')
        .send({
          type: 'sleep',
          date: '2024-01-01',
          duration: 7.5
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/v1/life-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          type: 'sleep'
          // date 누락
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/life-records', () => {
    beforeEach(async () => {
      const LifeRecord = require('../../src/models/LifeRecord');

      const records = [
        {
          userId,
          type: 'sleep',
          date: new Date('2024-01-01'),
          duration: 7.5,
          quality: 4
        },
        {
          userId,
          type: 'meal',
          date: new Date('2024-01-01'),
          mealType: 'breakfast',
          quality: 5
        },
        {
          userId,
          type: 'exercise',
          date: new Date('2024-01-01'),
          duration: 1.0,
          exerciseType: 'running',
          intensity: 3
        }
      ];

      await LifeRecord.insertMany(records);
    });

    it('should return 200 with list of life records', async () => {
      const response = await request(app)
        .get('/api/v1/life-records')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('records');
      expect(Array.isArray(response.body.records)).toBe(true);
      expect(response.body.records.length).toBeGreaterThan(0);
    });

    it('should filter by type', async () => {
      const response = await request(app)
        .get('/api/v1/life-records?type=sleep')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.records.every(r => r.type === 'sleep')).toBe(true);
    });

    it('should filter by date range', async () => {
      const response = await request(app)
        .get('/api/v1/life-records?startDate=2024-01-01&endDate=2024-01-31')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('records');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/life-records');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/life-records/analytics', () => {
    beforeEach(async () => {
      const LifeRecord = require('../../src/models/LifeRecord');

      const records = [
        { userId, type: 'sleep', date: new Date('2024-01-01'), duration: 7.5, quality: 4 },
        { userId, type: 'sleep', date: new Date('2024-01-02'), duration: 8.0, quality: 5 },
        { userId, type: 'meal', date: new Date('2024-01-01'), mealType: 'breakfast', quality: 5 },
        { userId, type: 'exercise', date: new Date('2024-01-01'), duration: 1.0, exerciseType: 'running', intensity: 3 }
      ];

      await LifeRecord.insertMany(records);
    });

    it('should return 200 with analytics data', async () => {
      const response = await request(app)
        .get('/api/v1/life-records/analytics')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('analytics');
      expect(response.body.analytics).toHaveProperty('sleep');
      expect(response.body.analytics).toHaveProperty('meals');
      expect(response.body.analytics).toHaveProperty('exercise');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/life-records/analytics');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/v1/life-records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const LifeRecord = require('../../src/models/LifeRecord');

      const record = new LifeRecord({
        userId,
        type: 'sleep',
        date: new Date('2024-01-01'),
        duration: 7.5,
        quality: 4
      });

      await record.save();
      recordId = record._id;
    });

    it('should return 200 with updated record', async () => {
      const response = await request(app)
        .put(`/api/v1/life-records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          duration: 8.0,
          quality: 5,
          notes: '업데이트된 내용'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('record');
      expect(response.body.record).toHaveProperty('duration', 8.0);
      expect(response.body.record).toHaveProperty('quality', 5);
    });

    it('should return 404 when record does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/v1/life-records/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ duration: 8.0 });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('DELETE /api/v1/life-records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const LifeRecord = require('../../src/models/LifeRecord');

      const record = new LifeRecord({
        userId,
        type: 'sleep',
        date: new Date('2024-01-01'),
        duration: 7.5,
        quality: 4
      });

      await record.save();
      recordId = record._id;
    });

    it('should return 200 when record is deleted', async () => {
      const response = await request(app)
        .delete(`/api/v1/life-records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('should return 404 when record does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/v1/life-records/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});

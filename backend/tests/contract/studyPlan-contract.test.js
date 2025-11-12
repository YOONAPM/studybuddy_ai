const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/middleware/auth');

describe('Study Plan API Contract Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // 테스트용 사용자 생성
    const user = new User({
      email: 'studyplan-test@example.com',
      password: 'password123',
      name: '학습계획테스트'
    });
    await user.save();
    userId = user._id;
    authToken = generateToken(userId);
  });

  describe('POST /api/v1/study-plans', () => {
    it('should return 201 with AI-generated study plan', async () => {
      const response = await request(app)
        .post('/api/v1/study-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          goal: {
            examType: '수능',
            target: '서울대 경영학과',
            targetDate: '2026-11-15'
          },
          currentLevel: {
            subjects: [
              { name: '국어', score: 70 },
              { name: '수학', score: 60 },
              { name: '영어', score: 80 }
            ]
          },
          availableHours: 10,
          learningStyle: '아침형'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('plan');
      expect(response.body.plan).toHaveProperty('_id');
      expect(response.body.plan).toHaveProperty('userId', userId.toString());
      expect(response.body.plan).toHaveProperty('dailySchedule');
      expect(response.body.plan.dailySchedule).toHaveProperty('subjects');
      expect(Array.isArray(response.body.plan.dailySchedule.subjects)).toBe(true);
      expect(response.body.plan).toHaveProperty('weeklyMilestones');
      expect(Array.isArray(response.body.plan.weeklyMilestones)).toBe(true);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/study-plans')
        .send({
          goal: { examType: '수능', target: '목표대학' },
          availableHours: 8
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/v1/study-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          goal: { examType: '수능' }
          // availableHours 누락
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 when availableHours is invalid', async () => {
      const response = await request(app)
        .post('/api/v1/study-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          goal: { examType: '수능', target: '목표대학' },
          availableHours: 25 // 24시간 초과
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/study-plans/:id', () => {
    let planId;

    beforeEach(async () => {
      // 테스트용 학습 계획 생성
      const createResponse = await request(app)
        .post('/api/v1/study-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          goal: {
            examType: '공무원',
            target: '9급 행정직',
            targetDate: '2026-04-01'
          },
          availableHours: 8
        });

      planId = createResponse.body.plan._id;
    });

    it('should return 200 with study plan details', async () => {
      const response = await request(app)
        .get(`/api/v1/study-plans/${planId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('plan');
      expect(response.body.plan).toHaveProperty('_id', planId);
      expect(response.body.plan).toHaveProperty('userId', userId.toString());
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get(`/api/v1/study-plans/${planId}`);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 404 when plan does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/v1/study-plans/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 403 when accessing another user\'s plan', async () => {
      // 다른 사용자 생성
      const otherUser = new User({
        email: 'other-user@example.com',
        password: 'password123',
        name: '다른유저'
      });
      await otherUser.save();
      const otherToken = generateToken(otherUser._id);

      const response = await request(app)
        .get(`/api/v1/study-plans/${planId}`)
        .set('Authorization', `Bearer ${otherToken}`);

      expect(response.status).toBe(403);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/v1/study-plans/:id', () => {
    let planId;

    beforeEach(async () => {
      const createResponse = await request(app)
        .post('/api/v1/study-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          goal: { examType: '수능', target: '목표대학' },
          availableHours: 8
        });

      planId = createResponse.body.plan._id;
    });

    it('should return 200 with updated study plan', async () => {
      const response = await request(app)
        .put(`/api/v1/study-plans/${planId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          availableHours: 10,
          dailySchedule: {
            subjects: [
              { name: '수학', hours: 4, priority: 1 }
            ]
          }
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('plan');
      expect(response.body.plan).toHaveProperty('_id', planId);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .put(`/api/v1/study-plans/${planId}`)
        .send({ availableHours: 10 });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 404 when plan does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/v1/study-plans/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ availableHours: 10 });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/study-plans/:id/progress', () => {
    let planId;

    beforeEach(async () => {
      const createResponse = await request(app)
        .post('/api/v1/study-plans')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          goal: { examType: '수능', target: '목표대학' },
          availableHours: 8
        });

      planId = createResponse.body.plan._id;
    });

    it('should return 200 with progress data', async () => {
      const response = await request(app)
        .get(`/api/v1/study-plans/${planId}/progress`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('progress');
      expect(response.body.progress).toHaveProperty('completionRate');
      expect(response.body.progress).toHaveProperty('totalPlannedHours');
      expect(response.body.progress).toHaveProperty('totalStudiedHours');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get(`/api/v1/study-plans/${planId}/progress`);

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 404 when plan does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/v1/study-plans/${fakeId}/progress`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});

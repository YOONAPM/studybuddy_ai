const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const StudyPlan = require('../../src/models/StudyPlan');
const StudyRecord = require('../../src/models/StudyRecord');
const { generateToken } = require('../../src/middleware/auth');

describe('AI Coaching API Contract Tests', () => {
  let authToken;
  let userId;
  let planId;

  beforeEach(async () => {
    // 테스트용 사용자 생성
    const user = new User({
      email: 'aicoaching-test@example.com',
      password: 'password123',
      name: 'AI코칭테스트'
    });
    await user.save();
    userId = user._id;
    authToken = generateToken(userId);

    // 테스트용 학습 계획 생성
    const plan = new StudyPlan({
      userId,
      goal: {
        examType: '수능',
        target: '목표대학',
        targetDate: new Date('2026-11-15')
      },
      availableHours: 10,
      dailySchedule: {
        subjects: [
          { name: '수학', hours: 4, priority: 1, weeklyGoal: '미적분 완성' },
          { name: '영어', hours: 3, priority: 2, weeklyGoal: '독해 연습' }
        ]
      },
      isActive: true
    });
    await plan.save();
    planId = plan._id;

    // 테스트용 학습 기록 생성
    const startTime = new Date();
    startTime.setHours(startTime.getHours() - 2);
    const endTime = new Date();

    const record = new StudyRecord({
      userId,
      planId,
      subject: '수학',
      startTime,
      endTime,
      duration: 120,
      content: '미적분 기본 개념 학습',
      understanding: 4
    });
    await record.save();
  });

  describe('POST /api/v1/ai-coaching/ask', () => {
    it('should return 200 with AI response', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/ask')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          question: '수학 공부를 어떻게 하면 좋을까요?'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('answer');
      expect(response.body.answer).toHaveProperty('message');
      expect(typeof response.body.answer.message).toBe('string');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/ask')
        .send({
          question: '수학 공부를 어떻게 하면 좋을까요?'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when question is missing', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/ask')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when question is too short', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/ask')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          question: '안녕'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/v1/ai-coaching/motivation', () => {
    it('should return 200 with motivation message', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/motivation')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('message');
      expect(typeof response.body.message).toBe('string');
      expect(response.body.message.length).toBeGreaterThan(10);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/motivation');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/v1/ai-coaching/strategy', () => {
    it('should return 200 with study strategy', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/strategy')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('strategy');
      expect(response.body.strategy).toHaveProperty('subject', '수학');
      expect(response.body.strategy).toHaveProperty('recommendations');
      expect(Array.isArray(response.body.strategy.recommendations)).toBe(true);
    });

    it('should return 400 when subject is missing', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/strategy')
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/strategy')
        .send({
          subject: '수학'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('POST /api/v1/ai-coaching/analyze-progress', () => {
    it('should return 200 with progress analysis', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/analyze-progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('analysis');
      expect(response.body.analysis).toHaveProperty('summary');
      expect(response.body.analysis).toHaveProperty('strengths');
      expect(response.body.analysis).toHaveProperty('improvements');
      expect(Array.isArray(response.body.analysis.strengths)).toBe(true);
      expect(Array.isArray(response.body.analysis.improvements)).toBe(true);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/ai-coaching/analyze-progress');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 404 when no active study plan', async () => {
      // 학습 계획 비활성화
      await StudyPlan.findByIdAndUpdate(planId, { isActive: false });

      const response = await request(app)
        .post('/api/v1/ai-coaching/analyze-progress')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/ai-coaching/daily-tip', () => {
    it('should return 200 with daily tip', async () => {
      const response = await request(app)
        .get('/api/v1/ai-coaching/daily-tip')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('tip');
      expect(typeof response.body.tip).toBe('string');
      expect(response.body.tip.length).toBeGreaterThan(10);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/ai-coaching/daily-tip');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});

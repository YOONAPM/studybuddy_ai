const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const StudyPlan = require('../../src/models/StudyPlan');
const { generateToken } = require('../../src/middleware/auth');

describe('Study Record API Contract Tests', () => {
  let authToken;
  let userId;
  let planId;

  beforeEach(async () => {
    // 테스트용 사용자 생성
    const user = new User({
      email: 'studyrecord-test@example.com',
      password: 'password123',
      name: '학습기록테스트'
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
  });

  describe('POST /api/v1/study-records', () => {
    it('should return 201 with created study record', async () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // 2시간 후

      const response = await request(app)
        .post('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          planId: planId.toString(),
          subject: '수학',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          content: '미적분 기본 개념 학습',
          understanding: 4
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('record');
      expect(response.body.record).toHaveProperty('_id');
      expect(response.body.record).toHaveProperty('userId', userId.toString());
      expect(response.body.record).toHaveProperty('planId', planId.toString());
      expect(response.body.record).toHaveProperty('subject', '수학');
      expect(response.body.record).toHaveProperty('duration');
      expect(response.body.record.duration).toBeCloseTo(120, 1); // 약 120분
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/study-records')
        .send({
          planId: planId.toString(),
          subject: '수학',
          startTime: new Date().toISOString(),
          endTime: new Date().toISOString()
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학'
          // startTime, endTime 누락
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when endTime is before startTime', async () => {
      const endTime = new Date();
      const startTime = new Date(endTime.getTime() + 60 * 60 * 1000); // 1시간 후

      const response = await request(app)
        .post('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          planId: planId.toString(),
          subject: '수학',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString()
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/study-records', () => {
    beforeEach(async () => {
      // 테스트용 학습 기록 생성
      const StudyRecord = require('../../src/models/StudyRecord');

      const records = [
        {
          userId,
          planId,
          subject: '수학',
          startTime: new Date('2024-01-01T09:00:00'),
          endTime: new Date('2024-01-01T11:00:00'),
          duration: 120,
          content: '미적분 학습',
          understanding: 4
        },
        {
          userId,
          planId,
          subject: '영어',
          startTime: new Date('2024-01-01T14:00:00'),
          endTime: new Date('2024-01-01T16:00:00'),
          duration: 120,
          content: '독해 연습',
          understanding: 5
        }
      ];

      await StudyRecord.insertMany(records);
    });

    it('should return 200 with list of study records', async () => {
      const response = await request(app)
        .get('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('records');
      expect(Array.isArray(response.body.records)).toBe(true);
      expect(response.body.records.length).toBeGreaterThan(0);
    });

    it('should filter by subject', async () => {
      const response = await request(app)
        .get('/api/v1/study-records?subject=수학')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.records.every(r => r.subject === '수학')).toBe(true);
    });

    it('should filter by date range', async () => {
      const response = await request(app)
        .get('/api/v1/study-records?startDate=2024-01-01&endDate=2024-01-31')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('records');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/study-records');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/study-records/analytics', () => {
    beforeEach(async () => {
      const StudyRecord = require('../../src/models/StudyRecord');

      const records = [
        {
          userId,
          planId,
          subject: '수학',
          startTime: new Date('2024-01-01T09:00:00'),
          endTime: new Date('2024-01-01T11:00:00'),
          duration: 120
        },
        {
          userId,
          planId,
          subject: '수학',
          startTime: new Date('2024-01-02T09:00:00'),
          endTime: new Date('2024-01-02T11:30:00'),
          duration: 150
        },
        {
          userId,
          planId,
          subject: '영어',
          startTime: new Date('2024-01-01T14:00:00'),
          endTime: new Date('2024-01-01T16:00:00'),
          duration: 120
        }
      ];

      await StudyRecord.insertMany(records);
    });

    it('should return 200 with analytics data', async () => {
      const response = await request(app)
        .get('/api/v1/study-records/analytics')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('analytics');
      expect(response.body.analytics).toHaveProperty('totalHours');
      expect(response.body.analytics).toHaveProperty('subjectBreakdown');
      expect(Array.isArray(response.body.analytics.subjectBreakdown)).toBe(true);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/study-records/analytics');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/v1/study-records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const StudyRecord = require('../../src/models/StudyRecord');

      const record = new StudyRecord({
        userId,
        planId,
        subject: '수학',
        startTime: new Date('2024-01-01T09:00:00'),
        endTime: new Date('2024-01-01T11:00:00'),
        duration: 120
      });

      await record.save();
      recordId = record._id;
    });

    it('should return 200 with updated record', async () => {
      const response = await request(app)
        .put(`/api/v1/study-records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          content: '수정된 학습 내용',
          understanding: 5
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('record');
      expect(response.body.record).toHaveProperty('content', '수정된 학습 내용');
      expect(response.body.record).toHaveProperty('understanding', 5);
    });

    it('should return 404 when record does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/v1/study-records/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ content: '수정' });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('DELETE /api/v1/study-records/:id', () => {
    let recordId;

    beforeEach(async () => {
      const StudyRecord = require('../../src/models/StudyRecord');

      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // 2시간 후

      const record = new StudyRecord({
        userId,
        planId,
        subject: '수학',
        startTime,
        endTime,
        duration: 120
      });

      await record.save();
      recordId = record._id;
    });

    it('should return 200 when record is deleted', async () => {
      const response = await request(app)
        .delete(`/api/v1/study-records/${recordId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('should return 404 when record does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/v1/study-records/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});

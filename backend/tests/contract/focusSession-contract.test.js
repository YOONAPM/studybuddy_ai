const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const { generateToken } = require('../../src/middleware/auth');

describe('Focus Session API Contract Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // 테스트용 사용자 생성
    const user = new User({
      email: 'focus-test@example.com',
      password: 'password123',
      name: '집중세션테스트'
    });
    await user.save();
    userId = user._id;
    authToken = generateToken(userId);
  });

  describe('POST /api/v1/focus-sessions', () => {
    it('should return 201 with created focus session', async () => {
      const response = await request(app)
        .post('/api/v1/focus-sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학',
          duration: 25,
          type: 'focus'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('session');
      expect(response.body.session).toHaveProperty('_id');
      expect(response.body.session).toHaveProperty('userId', userId.toString());
      expect(response.body.session).toHaveProperty('subject', '수학');
      expect(response.body.session).toHaveProperty('duration', 25);
      expect(response.body.session).toHaveProperty('type', 'focus');
      expect(response.body.session).toHaveProperty('status', 'active');
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .post('/api/v1/focus-sessions')
        .send({
          subject: '수학',
          duration: 25,
          type: 'focus'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when required fields are missing', async () => {
      const response = await request(app)
        .post('/api/v1/focus-sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학'
          // duration, type 누락
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when duration is invalid', async () => {
      const response = await request(app)
        .post('/api/v1/focus-sessions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학',
          duration: -5,
          type: 'focus'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('PUT /api/v1/focus-sessions/:id/complete', () => {
    let sessionId;

    beforeEach(async () => {
      const FocusSession = require('../../src/models/FocusSession');

      const session = new FocusSession({
        userId,
        subject: '수학',
        duration: 25,
        type: 'focus',
        status: 'active',
        startTime: new Date()
      });

      await session.save();
      sessionId = session._id;
    });

    it('should return 200 with completed session', async () => {
      const response = await request(app)
        .put(`/api/v1/focus-sessions/${sessionId}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actualDuration: 24,
          completed: true
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('session');
      expect(response.body.session).toHaveProperty('status', 'completed');
      expect(response.body.session).toHaveProperty('actualDuration', 24);
      expect(response.body.session).toHaveProperty('completed', true);
    });

    it('should return 404 when session does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/v1/focus-sessions/${fakeId}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actualDuration: 24,
          completed: true
        });

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when actualDuration is missing', async () => {
      const response = await request(app)
        .put(`/api/v1/focus-sessions/${sessionId}/complete`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          completed: true
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/focus-sessions', () => {
    beforeEach(async () => {
      const FocusSession = require('../../src/models/FocusSession');

      const sessions = [
        {
          userId,
          subject: '수학',
          duration: 25,
          type: 'focus',
          status: 'completed',
          startTime: new Date('2024-01-01T09:00:00'),
          endTime: new Date('2024-01-01T09:25:00'),
          actualDuration: 25,
          completed: true
        },
        {
          userId,
          subject: '영어',
          duration: 25,
          type: 'focus',
          status: 'completed',
          startTime: new Date('2024-01-01T10:00:00'),
          endTime: new Date('2024-01-01T10:25:00'),
          actualDuration: 25,
          completed: true
        }
      ];

      await FocusSession.insertMany(sessions);
    });

    it('should return 200 with list of focus sessions', async () => {
      const response = await request(app)
        .get('/api/v1/focus-sessions')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('sessions');
      expect(Array.isArray(response.body.sessions)).toBe(true);
      expect(response.body.sessions.length).toBeGreaterThan(0);
    });

    it('should filter by subject', async () => {
      const response = await request(app)
        .get('/api/v1/focus-sessions?subject=수학')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.sessions.every(s => s.subject === '수학')).toBe(true);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/focus-sessions');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/focus-sessions/stats', () => {
    beforeEach(async () => {
      const FocusSession = require('../../src/models/FocusSession');

      const sessions = [
        {
          userId,
          subject: '수학',
          duration: 25,
          type: 'focus',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          actualDuration: 25,
          completed: true
        },
        {
          userId,
          subject: '수학',
          duration: 25,
          type: 'focus',
          status: 'completed',
          startTime: new Date(),
          endTime: new Date(),
          actualDuration: 20,
          completed: false
        }
      ];

      await FocusSession.insertMany(sessions);
    });

    it('should return 200 with statistics', async () => {
      const response = await request(app)
        .get('/api/v1/focus-sessions/stats')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('stats');
      expect(response.body.stats).toHaveProperty('totalSessions');
      expect(response.body.stats).toHaveProperty('completedSessions');
      expect(response.body.stats).toHaveProperty('totalMinutes');
      expect(response.body.stats).toHaveProperty('completionRate');
      expect(response.body.stats.totalSessions).toBeGreaterThan(0);
    });

    it('should return 401 when not authenticated', async () => {
      const response = await request(app)
        .get('/api/v1/focus-sessions/stats');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('DELETE /api/v1/focus-sessions/:id', () => {
    let sessionId;

    beforeEach(async () => {
      const FocusSession = require('../../src/models/FocusSession');

      const session = new FocusSession({
        userId,
        subject: '수학',
        duration: 25,
        type: 'focus',
        status: 'active',
        startTime: new Date()
      });

      await session.save();
      sessionId = session._id;
    });

    it('should return 200 when session is deleted', async () => {
      const response = await request(app)
        .delete(`/api/v1/focus-sessions/${sessionId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
    });

    it('should return 404 when session does not exist', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/v1/focus-sessions/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});

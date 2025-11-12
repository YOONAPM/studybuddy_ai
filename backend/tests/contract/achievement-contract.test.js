const request = require('supertest');
const app = require('../../src/server');
const User = require('../../src/models/User');
const StudyRecord = require('../../src/models/StudyRecord');

describe('Achievement API Contract Tests', () => {
  let authToken;
  let userId;

  beforeEach(async () => {
    // 테스트 사용자 생성 및 로그인
    const signupRes = await request(app)
      .post('/api/v1/auth/signup')
      .send({
        email: `test${Date.now()}@example.com`,
        password: 'Password123!',
        name: '테스트 사용자'
      });

    authToken = signupRes.body.token;
    userId = signupRes.body.user._id || signupRes.body.user.id;
  });

  describe('GET /api/v1/achievements', () => {
    it('should return 200 with user achievements overview', async () => {
      const response = await request(app)
        .get('/api/v1/achievements')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('level');
      expect(response.body).toHaveProperty('experience');
      expect(response.body).toHaveProperty('experienceToNextLevel');
      expect(response.body).toHaveProperty('streak');
      expect(response.body).toHaveProperty('totalBadges');
      expect(response.body).toHaveProperty('recentBadges');
      expect(Array.isArray(response.body.recentBadges)).toBe(true);
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app)
        .get('/api/v1/achievements');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/v1/achievements/badges', () => {
    it('should return 200 with user badges list', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/badges')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('badges');
      expect(Array.isArray(response.body.badges)).toBe(true);
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('unlocked');
    });

    it('should include badge details', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/badges')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      if (response.body.badges.length > 0) {
        const badge = response.body.badges[0];
        expect(badge).toHaveProperty('id');
        expect(badge).toHaveProperty('name');
        expect(badge).toHaveProperty('description');
        expect(badge).toHaveProperty('icon');
        expect(badge).toHaveProperty('isUnlocked');
      }
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/badges');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/v1/achievements/streak', () => {
    it('should return 200 with streak information', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/streak')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('currentStreak');
      expect(response.body).toHaveProperty('longestStreak');
      expect(response.body).toHaveProperty('lastStudyDate');
      expect(typeof response.body.currentStreak).toBe('number');
      expect(typeof response.body.longestStreak).toBe('number');
    });

    it('should have 0 streak for new user', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/streak')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.currentStreak).toBe(0);
      expect(response.body.longestStreak).toBe(0);
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/streak');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/v1/achievements/level', () => {
    it('should return 200 with level information', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/level')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('level');
      expect(response.body).toHaveProperty('experience');
      expect(response.body).toHaveProperty('experienceToNextLevel');
      expect(response.body).toHaveProperty('totalStudyHours');
      expect(typeof response.body.level).toBe('number');
      expect(typeof response.body.experience).toBe('number');
    });

    it('should start at level 1 for new user', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/level')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.level).toBe(1);
      expect(response.body.experience).toBe(0);
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/level');

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/v1/achievements/check', () => {
    it('should return 200 and check for new achievements', async () => {
      const response = await request(app)
        .post('/api/v1/achievements/check')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('newBadges');
      expect(response.body).toHaveProperty('leveledUp');
      expect(Array.isArray(response.body.newBadges)).toBe(true);
      expect(typeof response.body.leveledUp).toBe('boolean');
    });

    it('should unlock "First Step" badge after first study record', async () => {
      // 첫 학습 기록 생성
      await request(app)
        .post('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학',
          startTime: new Date(Date.now() - 3600000),
          endTime: new Date(),
          understanding: 4
        });

      // 업적 체크
      const response = await request(app)
        .post('/api/v1/achievements/check')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.newBadges.length).toBeGreaterThan(0);

      const firstStepBadge = response.body.newBadges.find(b => b.id === 'first_step');
      expect(firstStepBadge).toBeDefined();
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app)
        .post('/api/v1/achievements/check');

      expect(response.status).toBe(401);
    });
  });

  describe('Achievement Integration', () => {
    it('should increase experience after study record', async () => {
      // 초기 레벨 확인
      const initialLevel = await request(app)
        .get('/api/v1/achievements/level')
        .set('Authorization', `Bearer ${authToken}`);

      const initialExp = initialLevel.body.experience;

      // 1시간 학습 기록 생성
      await request(app)
        .post('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '영어',
          startTime: new Date(Date.now() - 3600000),
          endTime: new Date(),
          understanding: 4
        });

      // 업적 체크
      await request(app)
        .post('/api/v1/achievements/check')
        .set('Authorization', `Bearer ${authToken}`);

      // 레벨 재확인
      const updatedLevel = await request(app)
        .get('/api/v1/achievements/level')
        .set('Authorization', `Bearer ${authToken}`);

      expect(updatedLevel.body.experience).toBeGreaterThan(initialExp);
    });

    it('should update streak on consecutive study days', async () => {
      // 오늘 학습 기록
      await request(app)
        .post('/api/v1/study-records')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subject: '수학',
          startTime: new Date(Date.now() - 3600000),
          endTime: new Date(),
          understanding: 4
        });

      // 업적 체크
      await request(app)
        .post('/api/v1/achievements/check')
        .set('Authorization', `Bearer ${authToken}`);

      // 스트릭 확인
      const streakResponse = await request(app)
        .get('/api/v1/achievements/streak')
        .set('Authorization', `Bearer ${authToken}`);

      expect(streakResponse.body.currentStreak).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Badge Unlocking Conditions', () => {
    it('should have correct badge structure for all badges', async () => {
      const response = await request(app)
        .get('/api/v1/achievements/badges')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.badges.length).toBeGreaterThan(0);

      response.body.badges.forEach(badge => {
        expect(badge).toHaveProperty('id');
        expect(badge).toHaveProperty('name');
        expect(badge).toHaveProperty('description');
        expect(badge).toHaveProperty('icon');
        expect(badge).toHaveProperty('condition');
        expect(badge).toHaveProperty('isUnlocked');
        expect(typeof badge.isUnlocked).toBe('boolean');
      });
    });
  });
});

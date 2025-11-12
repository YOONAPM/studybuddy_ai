const request = require('supertest');
const app = require('../../src/server');

describe('Auth API Contract Tests', () => {
  describe('POST /api/v1/auth/signup', () => {
    it('should return 201 with user data and token when signup is successful', async () => {
      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'test@example.com',
          password: 'password123',
          name: '테스트유저',
          phone: '010-1234-5678'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', 'test@example.com');
      expect(response.body.user).toHaveProperty('name', '테스트유저');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return 400 when email is missing', async () => {
      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          password: 'password123',
          name: '테스트유저'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 when email format is invalid', async () => {
      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'invalid-email',
          password: 'password123',
          name: '테스트유저'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 400 when password is too short', async () => {
      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'test@example.com',
          password: '12345',
          name: '테스트유저'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 409 when email already exists', async () => {
      // 첫 번째 회원가입
      await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: '중복테스트'
        });

      // 같은 이메일로 다시 회원가입 시도
      const response = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: '중복테스트2'
        });

      expect(response.status).toBe(409);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/already exists|이미 존재/i);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    beforeEach(async () => {
      // 테스트용 사용자 생성
      await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'login-test@example.com',
          password: 'password123',
          name: '로그인테스트'
        });
    });

    it('should return 200 with token when login is successful', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'login-test@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', 'login-test@example.com');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return 401 when email does not exist', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 401 when password is incorrect', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'login-test@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body.message).toMatch(/invalid|incorrect|잘못된|틀렸/i);
    });

    it('should return 400 when email or password is missing', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'login-test@example.com'
        });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('success', false);
    });
  });

  describe('GET /api/v1/auth/me', () => {
    let authToken;

    beforeEach(async () => {
      // 회원가입 및 로그인하여 토큰 획득
      const signupResponse = await request(app)
        .post('/api/v1/auth/signup')
        .send({
          email: 'me-test@example.com',
          password: 'password123',
          name: '현재유저테스트'
        });

      authToken = signupResponse.body.token;
    });

    it('should return 200 with user data when token is valid', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', 'me-test@example.com');
      expect(response.body.user).toHaveProperty('name', '현재유저테스트');
      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return 401 when token is missing', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 401 when token is invalid', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token-here');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });

    it('should return 401 when token format is incorrect', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', authToken); // Bearer 없이

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('success', false);
    });
  });
});

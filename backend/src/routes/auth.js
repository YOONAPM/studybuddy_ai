const express = require('express');
const User = require('../models/User');
const { auth, generateToken } = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/v1/auth/signup
 * 회원가입
 */
router.post('/signup', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    // 필수 필드 검증
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and name are required'
      });
    }

    // 비밀번호 길이 검증
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    // 이메일 중복 확인
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // 사용자 생성
    const user = new User({
      email,
      password,
      name,
      phone
    });

    await user.save();

    // JWT 토큰 생성
    const token = generateToken(user._id);

    // 응답 (비밀번호 제외)
    res.status(201).json({
      success: true,
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Signup error:', error);

    // Mongoose validation 에러
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    // 중복 키 에러 (이메일 unique 제약조건)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create user'
    });
  }
});

/**
 * POST /api/v1/auth/login
 * 로그인
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 필수 필드 검증
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // 사용자 조회
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // 비밀번호 검증
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // 마지막 로그인 시간 업데이트
    user.lastLoginAt = new Date();
    await user.save();

    // JWT 토큰 생성
    const token = generateToken(user._id);

    // 응답
    res.status(200).json({
      success: true,
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed'
    });
  }
});

/**
 * GET /api/v1/auth/me
 * 현재 로그인한 사용자 정보 조회
 * 인증 필요
 */
router.get('/me', auth, async (req, res) => {
  try {
    // auth 미들웨어에서 req.user에 사용자 정보가 추가됨
    res.status(200).json({
      success: true,
      user: req.user.toJSON()
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user information'
    });
  }
});

/**
 * POST /api/v1/auth/logout
 * 로그아웃 (클라이언트에서 토큰 삭제)
 */
router.post('/logout', auth, async (req, res) => {
  try {
    // JWT 기반 인증에서는 서버에서 할 일이 없음
    // 클라이언트에서 토큰을 삭제하면 됨
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Logout failed'
    });
  }
});

module.exports = router;

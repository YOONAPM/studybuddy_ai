const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const StudyPlan = require('../models/StudyPlan');
const StudyRecord = require('../models/StudyRecord');
const { calculateProgress } = require('../services/progressTrackerService');
const {
  answerQuestion,
  generateMotivation,
  generateStrategy,
  analyzeProgress,
  getDailyTip
} = require('../services/aiCoachService');

// 모든 라우트에 인증 적용
router.use(auth);

/**
 * POST /api/v1/ai-coaching/ask
 * AI에게 질문하기
 */
router.post('/ask', async (req, res) => {
  try {
    const { question } = req.body;
    const userId = req.userId;

    // 질문 유효성 검증
    if (!question || typeof question !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Question is required'
      });
    }

    if (question.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Question is too short'
      });
    }

    // 사용자 컨텍스트 수집
    const activePlan = await StudyPlan.findOne({ userId, isActive: true });
    const recentRecords = await StudyRecord.find({ userId })
      .sort({ startTime: -1 })
      .limit(10);

    let progress = null;
    if (activePlan) {
      try {
        progress = await calculateProgress(activePlan._id, userId);
      } catch (error) {
        // 진도 계산 실패해도 계속 진행
        console.error('Progress calculation failed:', error);
      }
    }

    const userContext = {
      studyPlan: activePlan,
      recentRecords,
      progress
    };

    // AI 답변 생성
    const answer = await answerQuestion(question, userContext);

    return res.status(200).json({
      success: true,
      answer
    });

  } catch (error) {
    console.error('Ask AI error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * POST /api/v1/ai-coaching/motivation
 * 동기부여 메시지 요청
 */
router.post('/motivation', async (req, res) => {
  try {
    const userId = req.userId;

    // 사용자 컨텍스트 수집
    const activePlan = await StudyPlan.findOne({ userId, isActive: true });
    const recentRecords = await StudyRecord.find({ userId })
      .sort({ startTime: -1 })
      .limit(10);

    let progress = null;
    if (activePlan) {
      try {
        progress = await calculateProgress(activePlan._id, userId);
      } catch (error) {
        console.error('Progress calculation failed:', error);
      }
    }

    const userContext = {
      studyPlan: activePlan,
      recentRecords,
      progress
    };

    // 동기부여 메시지 생성
    const message = await generateMotivation(userContext);

    return res.status(200).json({
      success: true,
      message
    });

  } catch (error) {
    console.error('Generate motivation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * POST /api/v1/ai-coaching/strategy
 * 과목별 학습 전략 제안
 */
router.post('/strategy', async (req, res) => {
  try {
    const { subject } = req.body;
    const userId = req.userId;

    // 과목 유효성 검증
    if (!subject || typeof subject !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Subject is required'
      });
    }

    // 사용자 컨텍스트 수집
    const activePlan = await StudyPlan.findOne({ userId, isActive: true });
    const recentRecords = await StudyRecord.find({ userId })
      .sort({ startTime: -1 })
      .limit(20);

    const userContext = {
      studyPlan: activePlan,
      recentRecords
    };

    // 학습 전략 생성
    const strategy = await generateStrategy(subject, userContext);

    return res.status(200).json({
      success: true,
      strategy
    });

  } catch (error) {
    console.error('Generate strategy error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * POST /api/v1/ai-coaching/analyze-progress
 * 진도 분석 및 피드백
 */
router.post('/analyze-progress', async (req, res) => {
  try {
    const userId = req.userId;

    // 활성 학습 계획 조회
    const activePlan = await StudyPlan.findOne({ userId, isActive: true });

    if (!activePlan) {
      return res.status(404).json({
        success: false,
        message: 'No active study plan found'
      });
    }

    // 진도 계산
    const progress = await calculateProgress(activePlan._id, userId);

    // 최근 학습 기록 조회
    const recentRecords = await StudyRecord.find({ userId })
      .sort({ startTime: -1 })
      .limit(20);

    // 진도 분석
    const analysis = await analyzeProgress(progress, recentRecords);

    return res.status(200).json({
      success: true,
      analysis
    });

  } catch (error) {
    console.error('Analyze progress error:', error);

    if (error.message === 'Study plan not found') {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * GET /api/v1/ai-coaching/daily-tip
 * 오늘의 학습 팁
 */
router.get('/daily-tip', async (req, res) => {
  try {
    const userId = req.userId;

    // 사용자 컨텍스트 수집 (간단하게)
    const activePlan = await StudyPlan.findOne({ userId, isActive: true });

    const userContext = {
      studyPlan: activePlan
    };

    // 오늘의 팁 생성
    const tip = await getDailyTip(userContext);

    return res.status(200).json({
      success: true,
      tip
    });

  } catch (error) {
    console.error('Get daily tip error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

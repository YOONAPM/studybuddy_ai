const express = require('express');
const { auth } = require('../middleware/auth');
const {
  createStudyPlan,
  getStudyPlanById,
  getActiveStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
  getUserStudyPlans
} = require('../services/studyPlannerService');
const { calculateProgress } = require('../services/progressTrackerService');

const router = express.Router();

// 모든 라우트에 인증 필요
router.use(auth);

/**
 * POST /api/v1/study-plans
 * 새로운 학습 계획 생성 (AI 기반)
 */
router.post('/', async (req, res) => {
  try {
    const userId = req.userId;
    const planData = req.body;

    const newPlan = await createStudyPlan(userId, planData);

    res.status(201).json({
      success: true,
      plan: newPlan
    });
  } catch (error) {
    console.error('Create study plan error:', error);

    if (error.message.includes('required')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    if (error.message.includes('between 1 and 24')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create study plan'
    });
  }
});

/**
 * GET /api/v1/study-plans/active
 * 현재 활성 학습 계획 조회
 */
router.get('/active', async (req, res) => {
  try {
    const userId = req.userId;
    const plan = await getActiveStudyPlan(userId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'No active study plan found'
      });
    }

    res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    console.error('Get active study plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active study plan'
    });
  }
});

/**
 * GET /api/v1/study-plans/:id
 * 특정 학습 계획 조회
 */
router.get('/:id', async (req, res) => {
  try {
    const userId = req.userId;
    const planId = req.params.id;

    const plan = await getStudyPlanById(planId, userId);

    res.status(200).json({
      success: true,
      plan
    });
  } catch (error) {
    console.error('Get study plan error:', error);

    if (error.message === 'Study plan not found') {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to get study plan'
    });
  }
});

/**
 * PUT /api/v1/study-plans/:id
 * 학습 계획 수정
 */
router.put('/:id', async (req, res) => {
  try {
    const userId = req.userId;
    const planId = req.params.id;
    const updateData = req.body;

    const updatedPlan = await updateStudyPlan(planId, userId, updateData);

    res.status(200).json({
      success: true,
      plan: updatedPlan
    });
  } catch (error) {
    console.error('Update study plan error:', error);

    if (error.message === 'Study plan not found') {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update study plan'
    });
  }
});

/**
 * DELETE /api/v1/study-plans/:id
 * 학습 계획 삭제
 */
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.userId;
    const planId = req.params.id;

    await deleteStudyPlan(planId, userId);

    res.status(200).json({
      success: true,
      message: 'Study plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete study plan error:', error);

    if (error.message === 'Study plan not found') {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to delete study plan'
    });
  }
});

/**
 * GET /api/v1/study-plans/:id/progress
 * 학습 진도율 조회
 */
router.get('/:id/progress', async (req, res) => {
  try {
    const userId = req.userId;
    const planId = req.params.id;

    const progress = await calculateProgress(planId, userId);

    res.status(200).json({
      success: true,
      progress
    });
  } catch (error) {
    console.error('Get progress error:', error);

    if (error.message === 'Study plan not found') {
      return res.status(404).json({
        success: false,
        message: 'Study plan not found'
      });
    }

    if (error.message === 'Access denied') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to get progress'
    });
  }
});

/**
 * GET /api/v1/study-plans
 * 사용자의 모든 학습 계획 조회
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.userId;
    const limit = parseInt(req.query.limit) || 10;

    const plans = await getUserStudyPlans(userId, limit);

    res.status(200).json({
      success: true,
      plans,
      count: plans.length
    });
  } catch (error) {
    console.error('Get user study plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get study plans'
    });
  }
});

module.exports = router;

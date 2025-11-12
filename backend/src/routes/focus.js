const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const FocusSession = require('../models/FocusSession');

// 모든 라우트에 인증 적용
router.use(auth);

/**
 * POST /api/v1/focus-sessions
 * 집중 세션 시작
 */
router.post('/', async (req, res) => {
  try {
    const { subject, duration, type, notes } = req.body;
    const userId = req.userId;

    // 필수 필드 검증
    if (!subject || !duration || !type) {
      return res.status(400).json({
        success: false,
        message: 'subject, duration, and type are required'
      });
    }

    // duration 유효성 검증
    if (duration < 1 || duration > 120) {
      return res.status(400).json({
        success: false,
        message: 'Duration must be between 1 and 120 minutes'
      });
    }

    // 집중 세션 생성
    const session = new FocusSession({
      userId,
      subject,
      duration,
      type,
      status: 'active',
      startTime: new Date(),
      notes: notes || ''
    });

    await session.save();

    return res.status(201).json({
      success: true,
      session: session.toJSON()
    });

  } catch (error) {
    console.error('Create focus session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * PUT /api/v1/focus-sessions/:id/complete
 * 집중 세션 완료
 */
router.put('/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { actualDuration, completed, interruptions, notes } = req.body;
    const userId = req.userId;

    // actualDuration 필수
    if (actualDuration === undefined || actualDuration === null) {
      return res.status(400).json({
        success: false,
        message: 'actualDuration is required'
      });
    }

    // 세션 조회
    const session = await FocusSession.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Focus session not found'
      });
    }

    // 권한 확인
    if (session.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // 세션 완료 처리
    session.status = 'completed';
    session.endTime = new Date();
    session.actualDuration = actualDuration;
    session.completed = completed !== undefined ? completed : true;

    if (interruptions !== undefined) {
      session.interruptions = interruptions;
    }

    if (notes !== undefined) {
      session.notes = notes;
    }

    await session.save();

    return res.status(200).json({
      success: true,
      session: session.toJSON()
    });

  } catch (error) {
    console.error('Complete focus session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * GET /api/v1/focus-sessions
 * 집중 세션 목록 조회
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.userId;
    const { subject, startDate, endDate, status, limit = 50 } = req.query;

    // 쿼리 조건 구성
    const query = { userId };

    if (subject) {
      query.subject = subject;
    }

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) {
        query.startTime.$gte = new Date(startDate);
      }
      if (endDate) {
        query.startTime.$lte = new Date(endDate);
      }
    }

    // 세션 조회
    const sessions = await FocusSession.find(query)
      .sort({ startTime: -1 })
      .limit(parseInt(limit));

    return res.status(200).json({
      success: true,
      sessions: sessions.map(s => s.toJSON())
    });

  } catch (error) {
    console.error('Get focus sessions error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * GET /api/v1/focus-sessions/stats
 * 집중 세션 통계
 */
router.get('/stats', async (req, res) => {
  try {
    const userId = req.userId;
    const { startDate, endDate } = req.query;

    // 기간 필터
    const query = { userId, status: 'completed' };

    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) {
        query.startTime.$gte = new Date(startDate);
      }
      if (endDate) {
        query.startTime.$lte = new Date(endDate);
      }
    }

    // 완료된 세션 조회
    const sessions = await FocusSession.find(query);

    // 통계 계산
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.completed).length;
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.actualDuration || 0), 0);
    const completionRate = totalSessions > 0
      ? Math.round((completedSessions / totalSessions) * 100)
      : 0;

    // 과목별 통계
    const subjectStats = {};
    sessions.forEach(s => {
      if (!subjectStats[s.subject]) {
        subjectStats[s.subject] = {
          subject: s.subject,
          sessions: 0,
          minutes: 0
        };
      }
      subjectStats[s.subject].sessions += 1;
      subjectStats[s.subject].minutes += s.actualDuration || 0;
    });

    const subjectBreakdown = Object.values(subjectStats);

    // 평균 세션 시간
    const avgSessionMinutes = totalSessions > 0
      ? Math.round(totalMinutes / totalSessions)
      : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalSessions,
        completedSessions,
        totalMinutes,
        completionRate,
        avgSessionMinutes,
        subjectBreakdown
      }
    });

  } catch (error) {
    console.error('Get focus stats error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * DELETE /api/v1/focus-sessions/:id
 * 집중 세션 삭제
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // 세션 조회
    const session = await FocusSession.findById(id);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Focus session not found'
      });
    }

    // 권한 확인
    if (session.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // 삭제
    await FocusSession.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Focus session deleted successfully'
    });

  } catch (error) {
    console.error('Delete focus session error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

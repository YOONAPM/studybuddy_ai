const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const StudyRecord = require('../models/StudyRecord');
const StudyPlan = require('../models/StudyPlan');

// 모든 라우트에 인증 적용
router.use(auth);

/**
 * POST /api/v1/study-records
 * 학습 기록 생성
 */
router.post('/', async (req, res) => {
  try {
    const { planId, subject, startTime, endTime, content, understanding, memo } = req.body;
    const userId = req.userId;

    // 필수 필드 검증
    if (!subject || !startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'subject, startTime, endTime are required'
      });
    }

    // 시간 유효성 검증
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'endTime must be after startTime'
      });
    }

    // planId가 있으면 해당 계획이 사용자의 것인지 확인
    if (planId) {
      const plan = await StudyPlan.findById(planId);
      if (!plan) {
        return res.status(404).json({
          success: false,
          message: 'Study plan not found'
        });
      }

      if (plan.userId.toString() !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
      }
    }

    // duration 계산 (분 단위)
    const durationMs = end - start;
    const duration = Math.round(durationMs / (1000 * 60));

    // 학습 기록 생성
    const record = new StudyRecord({
      userId,
      planId: planId || null,
      subject,
      startTime: start,
      endTime: end,
      duration,
      content: content || '',
      understanding: understanding || 3,
      memo: memo || ''
    });

    await record.save();

    return res.status(201).json({
      success: true,
      record: record.toJSON()
    });

  } catch (error) {
    console.error('Create study record error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * GET /api/v1/study-records
 * 학습 기록 조회 (필터링 지원: subject, startDate, endDate)
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.userId;
    const { subject, startDate, endDate, limit = 100 } = req.query;

    // 쿼리 조건 구성
    const query = { userId };

    if (subject) {
      query.subject = subject;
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

    // 학습 기록 조회
    const records = await StudyRecord.find(query)
      .sort({ startTime: -1 })
      .limit(parseInt(limit))
      .populate('planId', 'goal.examType goal.target');

    return res.status(200).json({
      success: true,
      records: records.map(r => r.toJSON())
    });

  } catch (error) {
    console.error('Get study records error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * GET /api/v1/study-records/analytics
 * 학습 분석 데이터 조회
 */
router.get('/analytics', async (req, res) => {
  try {
    const userId = req.userId;
    const { startDate, endDate } = req.query;

    // 기간 필터
    const query = { userId };
    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) {
        query.startTime.$gte = new Date(startDate);
      }
      if (endDate) {
        query.startTime.$lte = new Date(endDate);
      }
    }

    // 전체 학습 기록 조회
    const records = await StudyRecord.find(query);

    // 총 학습 시간 계산 (시간 단위)
    const totalMinutes = records.reduce((sum, record) => sum + record.duration, 0);
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10; // 소수점 1자리

    // 과목별 학습 시간 집계
    const subjectMap = {};
    records.forEach(record => {
      if (!subjectMap[record.subject]) {
        subjectMap[record.subject] = {
          subject: record.subject,
          hours: 0,
          count: 0
        };
      }
      subjectMap[record.subject].hours += record.duration / 60;
      subjectMap[record.subject].count += 1;
    });

    const subjectBreakdown = Object.values(subjectMap).map(item => ({
      subject: item.subject,
      hours: Math.round(item.hours * 10) / 10,
      count: item.count
    }));

    // 평균 이해도 계산
    const recordsWithUnderstanding = records.filter(r => r.understanding);
    const avgUnderstanding = recordsWithUnderstanding.length > 0
      ? recordsWithUnderstanding.reduce((sum, r) => sum + r.understanding, 0) / recordsWithUnderstanding.length
      : 0;

    return res.status(200).json({
      success: true,
      analytics: {
        totalHours,
        totalRecords: records.length,
        subjectBreakdown,
        averageUnderstanding: Math.round(avgUnderstanding * 10) / 10
      }
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * PUT /api/v1/study-records/:id
 * 학습 기록 수정
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const { subject, startTime, endTime, content, understanding, memo } = req.body;

    // 학습 기록 조회
    const record = await StudyRecord.findById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Study record not found'
      });
    }

    // 권한 확인
    if (record.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // 수정 가능한 필드만 업데이트
    if (subject !== undefined) record.subject = subject;
    if (content !== undefined) record.content = content;
    if (understanding !== undefined) record.understanding = understanding;
    if (memo !== undefined) record.memo = memo;

    // 시간 변경 시 duration 재계산
    if (startTime !== undefined) record.startTime = new Date(startTime);
    if (endTime !== undefined) record.endTime = new Date(endTime);

    if (startTime !== undefined || endTime !== undefined) {
      if (record.endTime <= record.startTime) {
        return res.status(400).json({
          success: false,
          message: 'endTime must be after startTime'
        });
      }
      const durationMs = record.endTime - record.startTime;
      record.duration = Math.round(durationMs / (1000 * 60));
    }

    await record.save();

    return res.status(200).json({
      success: true,
      record: record.toJSON()
    });

  } catch (error) {
    console.error('Update study record error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

/**
 * DELETE /api/v1/study-records/:id
 * 학습 기록 삭제
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    // 학습 기록 조회
    const record = await StudyRecord.findById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Study record not found'
      });
    }

    // 권한 확인
    if (record.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // 삭제
    await StudyRecord.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: 'Study record deleted successfully'
    });

  } catch (error) {
    console.error('Delete study record error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const LifeRecord = require('../models/LifeRecord');

// 모든 라우트에 인증 적용
router.use(auth);

/**
 * @route   POST /api/v1/life-records
 * @desc    생활 기록 생성
 * @access  Private
 */
router.post('/', async (req, res) => {
  try {
    const { type, date, duration, quality, mealType, exerciseType, intensity, notes } = req.body;
    const userId = req.user._id;

    // 필수 필드 검증
    if (!type || !date) {
      return res.status(400).json({
        success: false,
        message: 'type과 date는 필수입니다.'
      });
    }

    // 타입별 필수 필드 검증
    if (type === 'sleep') {
      if (duration === undefined || duration === null) {
        return res.status(400).json({
          success: false,
          message: '수면 기록에는 duration이 필요합니다.'
        });
      }
    }

    if (type === 'meal') {
      if (!mealType) {
        return res.status(400).json({
          success: false,
          message: '식사 기록에는 mealType이 필요합니다.'
        });
      }
    }

    if (type === 'exercise') {
      if (duration === undefined || duration === null) {
        return res.status(400).json({
          success: false,
          message: '운동 기록에는 duration이 필요합니다.'
        });
      }
      if (!exerciseType) {
        return res.status(400).json({
          success: false,
          message: '운동 기록에는 exerciseType이 필요합니다.'
        });
      }
    }

    const record = new LifeRecord({
      userId,
      type,
      date: new Date(date),
      duration,
      quality,
      mealType,
      exerciseType,
      intensity,
      notes
    });

    await record.save();

    res.status(201).json({
      success: true,
      record: record.toJSON()
    });
  } catch (error) {
    console.error('Error creating life record:', error);
    res.status(500).json({
      success: false,
      message: '생활 기록 생성에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/life-records
 * @desc    생활 기록 목록 조회 (필터링 지원)
 * @access  Private
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    const { type, startDate, endDate } = req.query;

    const filter = { userId };

    // 타입 필터
    if (type) {
      filter.type = type;
    }

    // 날짜 범위 필터
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.date.$lte = new Date(endDate);
      }
    }

    const records = await LifeRecord.find(filter)
      .sort({ date: -1 })
      .lean();

    res.status(200).json({
      success: true,
      records: records.map(r => ({
        ...r,
        id: r._id,
        _id: undefined,
        __v: undefined
      }))
    });
  } catch (error) {
    console.error('Error fetching life records:', error);
    res.status(500).json({
      success: false,
      message: '생활 기록 조회에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/life-records/analytics
 * @desc    생활 기록 분석 데이터
 * @access  Private
 */
router.get('/analytics', async (req, res) => {
  try {
    const userId = req.user._id;

    // 수면 분석
    const sleepRecords = await LifeRecord.find({ userId, type: 'sleep' })
      .sort({ date: -1 })
      .limit(30)
      .lean();

    const sleepAnalytics = {
      averageDuration: 0,
      averageQuality: 0,
      totalRecords: sleepRecords.length
    };

    if (sleepRecords.length > 0) {
      sleepAnalytics.averageDuration =
        sleepRecords.reduce((sum, r) => sum + (r.duration || 0), 0) / sleepRecords.length;

      const qualityRecords = sleepRecords.filter(r => r.quality);
      if (qualityRecords.length > 0) {
        sleepAnalytics.averageQuality =
          qualityRecords.reduce((sum, r) => sum + r.quality, 0) / qualityRecords.length;
      }
    }

    // 식사 분석
    const mealRecords = await LifeRecord.find({ userId, type: 'meal' })
      .sort({ date: -1 })
      .limit(30)
      .lean();

    const mealAnalytics = {
      totalRecords: mealRecords.length,
      byMealType: {
        breakfast: 0,
        lunch: 0,
        dinner: 0,
        snack: 0
      },
      averageQuality: 0
    };

    if (mealRecords.length > 0) {
      mealRecords.forEach(r => {
        if (r.mealType && mealAnalytics.byMealType[r.mealType] !== undefined) {
          mealAnalytics.byMealType[r.mealType]++;
        }
      });

      const qualityRecords = mealRecords.filter(r => r.quality);
      if (qualityRecords.length > 0) {
        mealAnalytics.averageQuality =
          qualityRecords.reduce((sum, r) => sum + r.quality, 0) / qualityRecords.length;
      }
    }

    // 운동 분석
    const exerciseRecords = await LifeRecord.find({ userId, type: 'exercise' })
      .sort({ date: -1 })
      .limit(30)
      .lean();

    const exerciseAnalytics = {
      totalRecords: exerciseRecords.length,
      totalDuration: 0,
      averageIntensity: 0,
      byType: {}
    };

    if (exerciseRecords.length > 0) {
      exerciseAnalytics.totalDuration =
        exerciseRecords.reduce((sum, r) => sum + (r.duration || 0), 0);

      const intensityRecords = exerciseRecords.filter(r => r.intensity);
      if (intensityRecords.length > 0) {
        exerciseAnalytics.averageIntensity =
          intensityRecords.reduce((sum, r) => sum + r.intensity, 0) / intensityRecords.length;
      }

      // 운동 타입별 집계
      exerciseRecords.forEach(r => {
        if (r.exerciseType) {
          if (!exerciseAnalytics.byType[r.exerciseType]) {
            exerciseAnalytics.byType[r.exerciseType] = 0;
          }
          exerciseAnalytics.byType[r.exerciseType]++;
        }
      });
    }

    res.status(200).json({
      success: true,
      analytics: {
        sleep: sleepAnalytics,
        meals: mealAnalytics,
        exercise: exerciseAnalytics
      }
    });
  } catch (error) {
    console.error('Error fetching life analytics:', error);
    res.status(500).json({
      success: false,
      message: '생활 분석 데이터 조회에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/v1/life-records/:id
 * @desc    생활 기록 수정
 * @access  Private
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const updates = req.body;

    const record = await LifeRecord.findOne({ _id: id, userId });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: '생활 기록을 찾을 수 없습니다.'
      });
    }

    // 수정 가능한 필드만 업데이트
    const allowedUpdates = ['duration', 'quality', 'mealType', 'exerciseType', 'intensity', 'notes', 'date'];
    allowedUpdates.forEach(field => {
      if (updates[field] !== undefined) {
        record[field] = updates[field];
      }
    });

    await record.save();

    res.status(200).json({
      success: true,
      record: record.toJSON()
    });
  } catch (error) {
    console.error('Error updating life record:', error);
    res.status(500).json({
      success: false,
      message: '생활 기록 수정에 실패했습니다.',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/v1/life-records/:id
 * @desc    생활 기록 삭제
 * @access  Private
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const record = await LifeRecord.findOne({ _id: id, userId });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: '생활 기록을 찾을 수 없습니다.'
      });
    }

    await LifeRecord.deleteOne({ _id: id });

    res.status(200).json({
      success: true,
      message: '생활 기록이 삭제되었습니다.'
    });
  } catch (error) {
    console.error('Error deleting life record:', error);
    res.status(500).json({
      success: false,
      message: '생활 기록 삭제에 실패했습니다.',
      error: error.message
    });
  }
});

module.exports = router;

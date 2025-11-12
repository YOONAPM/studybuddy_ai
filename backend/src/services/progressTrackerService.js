const StudyPlan = require('../models/StudyPlan');
const StudyRecord = require('../models/StudyRecord');

/**
 * 학습 진도율 계산
 * @param {String} planId - 학습 계획 ID
 * @param {String} userId - 사용자 ID
 * @returns {Object} - 진도율 정보
 */
const calculateProgress = async (planId, userId) => {
  try {
    const plan = await StudyPlan.findById(planId);

    if (!plan) {
      throw new Error('Study plan not found');
    }

    // 권한 확인
    if (plan.userId.toString() !== userId.toString()) {
      throw new Error('Access denied');
    }

    // 계획된 총 학습 시간 계산 (일일 시간 * 7일)
    const totalPlannedHours = plan.availableHours * 7;

    // 지난 7일간의 날짜 범위 계산
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    // 실제 학습 시간 조회 (지난 7일간)
    const studyRecords = await StudyRecord.find({
      userId,
      planId,
      startTime: { $gte: sevenDaysAgo, $lte: now }
    });

    // 총 학습 시간 계산 (시간 단위)
    const totalStudiedMinutes = studyRecords.reduce((sum, record) => sum + record.duration, 0);
    const totalStudiedHours = Math.round((totalStudiedMinutes / 60) * 10) / 10;

    // 진도율 계산
    const completionRate = totalPlannedHours > 0
      ? Math.min((totalStudiedHours / totalPlannedHours) * 100, 100)
      : 0;

    // 과목별 학습 시간 집계
    const subjectStudyMap = {};
    studyRecords.forEach(record => {
      if (!subjectStudyMap[record.subject]) {
        subjectStudyMap[record.subject] = 0;
      }
      subjectStudyMap[record.subject] += record.duration / 60; // 시간 단위로 변환
    });

    // 과목별 진도율
    const subjectProgress = plan.dailySchedule?.subjects?.map(subject => {
      const plannedHours = subject.hours * 7;
      const studiedHours = Math.round((subjectStudyMap[subject.name] || 0) * 10) / 10;
      const subjectRate = plannedHours > 0
        ? Math.min((studiedHours / plannedHours) * 100, 100)
        : 0;

      return {
        subject: subject.name,
        plannedHours,
        studiedHours,
        completionRate: Math.round(subjectRate * 10) / 10
      };
    }) || [];

    return {
      planId: plan._id,
      completionRate: Math.round(completionRate * 10) / 10,
      totalPlannedHours,
      totalStudiedHours,
      subjectProgress,
      weeklyGoal: plan.availableHours * 7,
      daysElapsed: Math.ceil((new Date() - plan.createdAt) / (1000 * 60 * 60 * 24)),
      lastUpdated: new Date()
    };
  } catch (error) {
    console.error('Calculate progress error:', error);
    throw error;
  }
};

/**
 * 주간 진도 요약
 * @param {String} userId - 사용자 ID
 * @returns {Object} - 주간 진도 요약
 */
const getWeeklySummary = async (userId) => {
  try {
    // 활성 학습 계획 조회
    const activePlan = await StudyPlan.findOne({ userId, isActive: true });

    if (!activePlan) {
      return {
        hasActivePlan: false,
        message: 'No active study plan'
      };
    }

    // 진도율 계산
    const progress = await calculateProgress(activePlan._id, userId);

    return {
      hasActivePlan: true,
      planId: activePlan._id,
      goal: activePlan.goal,
      weeklyProgress: progress,
      currentMilestone: activePlan.weeklyMilestones?.[0] || null
    };
  } catch (error) {
    console.error('Get weekly summary error:', error);
    throw error;
  }
};

module.exports = {
  calculateProgress,
  getWeeklySummary
};

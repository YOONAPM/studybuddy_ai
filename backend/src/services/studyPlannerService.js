const StudyPlan = require('../models/StudyPlan');
const { generateStudyPlan } = require('./aiCoachService');

/**
 * 새로운 학습 계획 생성 (AI 기반)
 * @param {String} userId - 사용자 ID
 * @param {Object} planData - 학습 계획 데이터
 * @returns {Object} - 생성된 학습 계획
 */
const createStudyPlan = async (userId, planData) => {
  try {
    const { goal, currentLevel, availableHours, learningStyle } = planData;

    // 필수 필드 검증
    if (!goal || !goal.examType || !availableHours) {
      throw new Error('Goal and availableHours are required');
    }

    // availableHours 검증
    if (availableHours < 1 || availableHours > 24) {
      throw new Error('Available hours must be between 1 and 24');
    }

    // AI를 통한 학습 계획 생성
    const aiGeneratedPlan = await generateStudyPlan(
      goal,
      currentLevel,
      availableHours,
      learningStyle
    );

    // 기존 활성 계획이 있으면 비활성화
    await StudyPlan.updateMany(
      { userId, isActive: true },
      { $set: { isActive: false } }
    );

    // 새 학습 계획 생성
    const newPlan = new StudyPlan({
      userId,
      goal,
      currentLevel,
      availableHours,
      learningStyle,
      dailySchedule: aiGeneratedPlan.dailySchedule,
      weeklyMilestones: aiGeneratedPlan.weeklyMilestones,
      weakSubjectStrategy: aiGeneratedPlan.weakSubjectStrategy,
      mockExamSchedule: aiGeneratedPlan.mockExamSchedule || [],
      isActive: true
    });

    await newPlan.save();

    return newPlan;
  } catch (error) {
    console.error('Create study plan error:', error);
    throw error;
  }
};

/**
 * 학습 계획 조회
 * @param {String} planId - 학습 계획 ID
 * @param {String} userId - 사용자 ID (권한 확인용)
 * @returns {Object} - 학습 계획
 */
const getStudyPlanById = async (planId, userId) => {
  try {
    const plan = await StudyPlan.findById(planId);

    if (!plan) {
      throw new Error('Study plan not found');
    }

    // 권한 확인
    if (plan.userId.toString() !== userId.toString()) {
      throw new Error('Access denied');
    }

    return plan;
  } catch (error) {
    console.error('Get study plan error:', error);
    throw error;
  }
};

/**
 * 사용자의 활성 학습 계획 조회
 * @param {String} userId - 사용자 ID
 * @returns {Object} - 활성 학습 계획
 */
const getActiveStudyPlan = async (userId) => {
  try {
    const plan = await StudyPlan.findOne({ userId, isActive: true });
    return plan;
  } catch (error) {
    console.error('Get active study plan error:', error);
    throw error;
  }
};

/**
 * 학습 계획 수정
 * @param {String} planId - 학습 계획 ID
 * @param {String} userId - 사용자 ID
 * @param {Object} updateData - 수정할 데이터
 * @returns {Object} - 수정된 학습 계획
 */
const updateStudyPlan = async (planId, userId, updateData) => {
  try {
    const plan = await StudyPlan.findById(planId);

    if (!plan) {
      throw new Error('Study plan not found');
    }

    // 권한 확인
    if (plan.userId.toString() !== userId.toString()) {
      throw new Error('Access denied');
    }

    // 허용된 필드만 업데이트
    const allowedUpdates = [
      'availableHours',
      'dailySchedule',
      'weeklyMilestones',
      'weakSubjectStrategy',
      'mockExamSchedule',
      'isActive'
    ];

    Object.keys(updateData).forEach(key => {
      if (allowedUpdates.includes(key)) {
        plan[key] = updateData[key];
      }
    });

    await plan.save();

    return plan;
  } catch (error) {
    console.error('Update study plan error:', error);
    throw error;
  }
};

/**
 * 학습 계획 삭제
 * @param {String} planId - 학습 계획 ID
 * @param {String} userId - 사용자 ID
 */
const deleteStudyPlan = async (planId, userId) => {
  try {
    const plan = await StudyPlan.findById(planId);

    if (!plan) {
      throw new Error('Study plan not found');
    }

    // 권한 확인
    if (plan.userId.toString() !== userId.toString()) {
      throw new Error('Access denied');
    }

    await plan.deleteOne();
  } catch (error) {
    console.error('Delete study plan error:', error);
    throw error;
  }
};

/**
 * 사용자의 모든 학습 계획 조회
 * @param {String} userId - 사용자 ID
 * @param {Number} limit - 조회 개수 제한
 * @returns {Array} - 학습 계획 목록
 */
const getUserStudyPlans = async (userId, limit = 10) => {
  try {
    const plans = await StudyPlan.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit);

    return plans;
  } catch (error) {
    console.error('Get user study plans error:', error);
    throw error;
  }
};

module.exports = {
  createStudyPlan,
  getStudyPlanById,
  getActiveStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
  getUserStudyPlans
};

const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  hours: {
    type: Number,
    required: true,
    min: 0
  },
  priority: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  weeklyGoal: {
    type: String
  },
  studyMethod: {
    type: String
  }
}, { _id: false });

const milestoneSchema = new mongoose.Schema({
  week: {
    type: Number,
    required: true
  },
  goal: {
    type: String,
    required: true
  },
  checkpoints: [String]
}, { _id: false });

const studyPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  goal: {
    examType: {
      type: String,
      required: true,
      enum: ['수능', '공무원', '자격증', '편입', '기타']
    },
    target: {
      type: String,
      required: true
    },
    targetDate: {
      type: Date
    }
  },
  currentLevel: {
    subjects: [{
      name: String,
      score: Number
    }]
  },
  availableHours: {
    type: Number,
    required: true,
    min: 1,
    max: 24
  },
  learningStyle: {
    type: String,
    enum: ['아침형', '저녁형', '밤형', '오후형', '자유형']
  },
  dailySchedule: {
    subjects: [subjectSchema]
  },
  weeklyMilestones: [milestoneSchema],
  weakSubjectStrategy: {
    type: String
  },
  mockExamSchedule: [Date],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// 사용자별 학습 계획 인덱스
studyPlanSchema.index({ userId: 1, isActive: 1 });
studyPlanSchema.index({ userId: 1, createdAt: -1 });

// JSON 변환 시 불필요한 필드 제거
studyPlanSchema.methods.toJSON = function() {
  const plan = this.toObject();
  delete plan.__v;
  return plan;
};

const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema);

module.exports = StudyPlan;

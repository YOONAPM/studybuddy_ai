const mongoose = require('mongoose');

const studyRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  planId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudyPlan',
    required: false
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true,
    validate: {
      validator: function(value) {
        return value > this.startTime;
      },
      message: 'endTime must be after startTime'
    }
  },
  duration: {
    type: Number, // 분 단위
    required: true
  },
  content: {
    type: String,
    trim: true,
    default: ''
  },
  understanding: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  memo: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// 인덱스 설정
studyRecordSchema.index({ userId: 1, startTime: -1 });
studyRecordSchema.index({ planId: 1, startTime: -1 });
studyRecordSchema.index({ subject: 1, startTime: -1 });

// duration 자동 계산 (저장 전)
studyRecordSchema.pre('save', function(next) {
  if (this.startTime && this.endTime) {
    const diffMs = this.endTime - this.startTime;
    this.duration = Math.round(diffMs / (1000 * 60)); // 분 단위로 변환
  }
  next();
});

// toJSON 변환 시 가상 필드 포함
studyRecordSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('StudyRecord', studyRecordSchema);

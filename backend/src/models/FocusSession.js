const mongoose = require('mongoose');

const focusSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  duration: {
    type: Number, // 분 단위
    required: true,
    min: 1,
    max: 120
  },
  type: {
    type: String,
    enum: ['focus', 'break'],
    required: true,
    default: 'focus'
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  startTime: {
    type: Date,
    required: true,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  actualDuration: {
    type: Number, // 실제 진행된 시간 (분)
    min: 0
  },
  completed: {
    type: Boolean,
    default: false
  },
  interruptions: {
    type: Number,
    default: 0,
    min: 0
  },
  notes: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true
});

// 인덱스 설정
focusSessionSchema.index({ userId: 1, startTime: -1 });
focusSessionSchema.index({ userId: 1, status: 1 });
focusSessionSchema.index({ subject: 1, startTime: -1 });

// toJSON 변환 시 가상 필드 포함
focusSessionSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    ret.id = ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('FocusSession', focusSessionSchema);

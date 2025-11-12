const mongoose = require('mongoose');

const lifeRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, '사용자 ID는 필수입니다.'],
      index: true
    },
    type: {
      type: String,
      enum: ['sleep', 'meal', 'exercise'],
      required: [true, '기록 유형은 필수입니다.']
    },
    date: {
      type: Date,
      required: [true, '날짜는 필수입니다.']
    },
    // Sleep & Exercise
    duration: {
      type: Number,
      min: [0, '시간은 0 이상이어야 합니다.']
    },
    // Sleep & Meal
    quality: {
      type: Number,
      min: [1, '품질은 1-5 사이여야 합니다.'],
      max: [5, '품질은 1-5 사이여야 합니다.']
    },
    // Meal specific
    mealType: {
      type: String,
      enum: ['breakfast', 'lunch', 'dinner', 'snack']
    },
    // Exercise specific
    exerciseType: {
      type: String
    },
    intensity: {
      type: Number,
      min: [1, '강도는 1-5 사이여야 합니다.'],
      max: [5, '강도는 1-5 사이여야 합니다.']
    },
    notes: {
      type: String,
      maxlength: [500, '메모는 500자를 초과할 수 없습니다.']
    }
  },
  {
    timestamps: true
  }
);

// 복합 인덱스
lifeRecordSchema.index({ userId: 1, date: -1 });
lifeRecordSchema.index({ userId: 1, type: 1, date: -1 });

// 타입별 필수 필드 검증
lifeRecordSchema.pre('save', function (next) {
  if (this.type === 'sleep') {
    if (this.duration === undefined || this.duration === null) {
      return next(new Error('수면 기록에는 duration이 필요합니다.'));
    }
  }

  if (this.type === 'meal') {
    if (!this.mealType) {
      return next(new Error('식사 기록에는 mealType이 필요합니다.'));
    }
  }

  if (this.type === 'exercise') {
    if (this.duration === undefined || this.duration === null) {
      return next(new Error('운동 기록에는 duration이 필요합니다.'));
    }
    if (!this.exerciseType) {
      return next(new Error('운동 기록에는 exerciseType이 필요합니다.'));
    }
  }

  next();
});

// toJSON 변환
lifeRecordSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj.__v;
  return obj;
};

const LifeRecord = mongoose.model('LifeRecord', lifeRecordSchema);

module.exports = LifeRecord;

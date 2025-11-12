const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  level: {
    type: Number,
    default: 1,
    min: 1
  },
  experience: {
    type: Number,
    default: 0,
    min: 0
  },
  badges: [{
    badgeId: {
      type: String,
      required: true
    },
    unlockedAt: {
      type: Date,
      default: Date.now
    }
  }],
  streak: {
    current: {
      type: Number,
      default: 0,
      min: 0
    },
    longest: {
      type: Number,
      default: 0,
      min: 0
    },
    lastStudyDate: {
      type: Date,
      default: null
    }
  },
  totalStudyHours: {
    type: Number,
    default: 0,
    min: 0
  },
  statistics: {
    totalStudyRecords: {
      type: Number,
      default: 0
    },
    totalFocusSessions: {
      type: Number,
      default: 0
    },
    totalPosts: {
      type: Number,
      default: 0
    },
    totalComments: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// 경험치에서 레벨 계산 (exponential growth)
achievementSchema.methods.calculateLevel = function() {
  // Level 1: 0 XP
  // Level 2: 100 XP
  // Level 3: 250 XP
  // Level 4: 450 XP
  // Formula: level = floor(sqrt(experience / 50)) + 1
  const calculatedLevel = Math.floor(Math.sqrt(this.experience / 50)) + 1;
  return Math.max(1, calculatedLevel);
};

// 다음 레벨까지 필요한 경험치 계산
achievementSchema.methods.getExperienceToNextLevel = function() {
  const currentLevel = this.level;
  const nextLevelExp = Math.pow(currentLevel, 2) * 50;
  const currentLevelExp = Math.pow(currentLevel - 1, 2) * 50;
  const expInCurrentLevel = this.experience - currentLevelExp;
  const expNeededForLevel = nextLevelExp - currentLevelExp;
  return expNeededForLevel - expInCurrentLevel;
};

// 배지 언락 확인
achievementSchema.methods.hasBadge = function(badgeId) {
  return this.badges.some(b => b.badgeId === badgeId);
};

// 배지 추가
achievementSchema.methods.unlockBadge = function(badgeId) {
  if (!this.hasBadge(badgeId)) {
    this.badges.push({ badgeId, unlockedAt: new Date() });
    return true;
  }
  return false;
};

// 경험치 추가 및 레벨업 체크
achievementSchema.methods.addExperience = function(exp) {
  const oldLevel = this.level;
  this.experience += exp;
  const newLevel = this.calculateLevel();

  if (newLevel > oldLevel) {
    this.level = newLevel;
    return { leveledUp: true, oldLevel, newLevel };
  }

  return { leveledUp: false };
};

// 스트릭 업데이트
achievementSchema.methods.updateStreak = function(studyDate = new Date()) {
  const today = new Date(studyDate);
  today.setHours(0, 0, 0, 0);

  if (!this.streak.lastStudyDate) {
    // 첫 학습
    this.streak.current = 1;
    this.streak.longest = 1;
    this.streak.lastStudyDate = today;
    return { streakIncreased: true, current: 1 };
  }

  const lastStudy = new Date(this.streak.lastStudyDate);
  lastStudy.setHours(0, 0, 0, 0);

  const daysDiff = Math.floor((today - lastStudy) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    // 같은 날 - 스트릭 유지
    return { streakIncreased: false, current: this.streak.current };
  } else if (daysDiff === 1) {
    // 연속된 날 - 스트릭 증가
    this.streak.current += 1;
    if (this.streak.current > this.streak.longest) {
      this.streak.longest = this.streak.current;
    }
    this.streak.lastStudyDate = today;
    return { streakIncreased: true, current: this.streak.current };
  } else {
    // 스트릭 끊김 - 리셋
    this.streak.current = 1;
    this.streak.lastStudyDate = today;
    return { streakIncreased: false, current: 1, streakBroken: true };
  }
};

// 인덱스 설정
achievementSchema.index({ userId: 1 });
achievementSchema.index({ level: -1 });
achievementSchema.index({ experience: -1 });

const Achievement = mongoose.model('Achievement', achievementSchema);

module.exports = Achievement;

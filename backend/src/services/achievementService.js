const Achievement = require('../models/Achievement');
const StudyRecord = require('../models/StudyRecord');
const FocusSession = require('../models/FocusSession');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const { getAllBadges, getBadgeById } = require('../config/badges');

class AchievementService {
  // Achievement 문서 가져오기 또는 생성
  async getOrCreateAchievement(userId) {
    let achievement = await Achievement.findOne({ userId });

    if (!achievement) {
      achievement = await Achievement.create({ userId });
    }

    return achievement;
  }

  // 사용자 통계 수집
  async collectUserStats(userId) {
    const [
      studyRecords,
      focusSessions,
      posts,
      comments,
      perfectUnderstandingRecords
    ] = await Promise.all([
      StudyRecord.find({ userId }).sort({ startTime: -1 }),
      FocusSession.find({ userId, status: 'completed' }),
      Post.find({ author: userId }),
      Comment.find({ author: userId }),
      StudyRecord.find({ userId, understanding: 5 })
    ]);

    // 총 학습 시간 계산 (분 -> 시간)
    const totalMinutes = studyRecords.reduce((sum, record) => sum + (record.duration || 0), 0);
    const totalStudyHours = totalMinutes / 60;

    // 특수 조건 체크
    const hasEarlyMorningStudy = studyRecords.some(record => {
      const hour = new Date(record.startTime).getHours();
      return hour >= 0 && hour < 6;
    });

    const hasLateNightStudy = studyRecords.some(record => {
      const hour = new Date(record.startTime).getHours();
      return hour >= 23;
    });

    const hasLongSession = studyRecords.some(record => {
      return (record.duration || 0) >= 180; // 3시간 = 180분
    });

    // 가장 최근 학습 날짜
    const lastStudyDate = studyRecords.length > 0 ? studyRecords[0].startTime : null;

    return {
      totalStudyRecords: studyRecords.length,
      totalFocusSessions: focusSessions.length,
      totalPosts: posts.length,
      totalComments: comments.length,
      totalStudyHours,
      perfectUnderstandingCount: perfectUnderstandingRecords.length,
      hasEarlyMorningStudy,
      hasLateNightStudy,
      hasLongSession,
      lastStudyDate
    };
  }

  // 배지 언락 조건 체크
  async checkAndUnlockBadges(userId) {
    const achievement = await this.getOrCreateAchievement(userId);
    const stats = await this.collectUserStats(userId);

    // Achievement 문서의 statistics 업데이트
    achievement.statistics = {
      totalStudyRecords: stats.totalStudyRecords,
      totalFocusSessions: stats.totalFocusSessions,
      totalPosts: stats.totalPosts,
      totalComments: stats.totalComments
    };
    achievement.totalStudyHours = stats.totalStudyHours;

    // 경험치 업데이트 (1분 = 1 XP)
    const totalMinutes = stats.totalStudyHours * 60;
    achievement.experience = Math.floor(totalMinutes);
    achievement.level = achievement.calculateLevel();

    // 스트릭 업데이트
    if (stats.lastStudyDate) {
      achievement.updateStreak(stats.lastStudyDate);
    }

    const allBadges = getAllBadges();
    const newlyUnlocked = [];

    for (const badge of allBadges) {
      // 이미 보유한 배지는 스킵
      if (achievement.hasBadge(badge.id)) {
        continue;
      }

      // 배지 언락 조건 확인
      let unlockCondition = false;

      switch (badge.id) {
        case 'first_step':
          unlockCondition = stats.totalStudyRecords >= 1;
          break;
        case 'early_bird':
          unlockCondition = stats.hasEarlyMorningStudy;
          break;
        case 'night_owl':
          unlockCondition = stats.hasLateNightStudy;
          break;
        case 'week_warrior':
          unlockCondition = achievement.streak.current >= 7 || achievement.streak.longest >= 7;
          break;
        case 'month_master':
          unlockCondition = achievement.streak.current >= 30 || achievement.streak.longest >= 30;
          break;
        case 'study_marathon':
          unlockCondition = stats.hasLongSession;
          break;
        case 'ten_hours':
          unlockCondition = stats.totalStudyHours >= 10;
          break;
        case 'fifty_hours':
          unlockCondition = stats.totalStudyHours >= 50;
          break;
        case 'hundred_hours':
          unlockCondition = stats.totalStudyHours >= 100;
          break;
        case 'five_hundred_hours':
          unlockCondition = stats.totalStudyHours >= 500;
          break;
        case 'community_starter':
          unlockCondition = stats.totalPosts >= 1;
          break;
        case 'active_member':
          unlockCondition = stats.totalPosts >= 10;
          break;
        case 'helpful_buddy':
          unlockCondition = stats.totalComments >= 50;
          break;
        case 'focus_beginner':
          unlockCondition = stats.totalFocusSessions >= 10;
          break;
        case 'focus_master':
          unlockCondition = stats.totalFocusSessions >= 100;
          break;
        case 'perfect_understanding':
          unlockCondition = stats.perfectUnderstandingCount >= 50;
          break;
        case 'level_5':
          unlockCondition = achievement.level >= 5;
          break;
        case 'level_10':
          unlockCondition = achievement.level >= 10;
          break;
        case 'level_20':
          unlockCondition = achievement.level >= 20;
          break;
        default:
          unlockCondition = false;
      }

      // 배지 언락
      if (unlockCondition) {
        achievement.unlockBadge(badge.id);
        newlyUnlocked.push(badge);
      }
    }

    await achievement.save();

    return {
      newBadges: newlyUnlocked,
      achievement
    };
  }

  // 경험치 추가 (학습 시간 기반)
  async addExperienceFromStudy(userId, durationMinutes) {
    const achievement = await this.getOrCreateAchievement(userId);

    // 1분 = 1 XP
    const experience = Math.floor(durationMinutes);
    const result = achievement.addExperience(experience);

    await achievement.save();

    return {
      ...result,
      experienceGained: experience,
      currentLevel: achievement.level,
      currentExperience: achievement.experience
    };
  }

  // 스트릭 업데이트
  async updateStreakFromStudy(userId, studyDate = new Date()) {
    const achievement = await this.getOrCreateAchievement(userId);
    const result = achievement.updateStreak(studyDate);

    await achievement.save();

    return {
      ...result,
      longestStreak: achievement.streak.longest
    };
  }

  // 사용자 배지 목록 가져오기
  async getUserBadges(userId) {
    const achievement = await this.getOrCreateAchievement(userId);
    const allBadges = getAllBadges();

    const badges = allBadges.map(badge => {
      const isUnlocked = achievement.hasBadge(badge.id);
      const unlockedBadge = achievement.badges.find(b => b.badgeId === badge.id);

      return {
        ...badge,
        isUnlocked,
        unlockedAt: isUnlocked ? unlockedBadge.unlockedAt : null
      };
    });

    const unlockedCount = badges.filter(b => b.isUnlocked).length;

    return {
      badges,
      total: allBadges.length,
      unlocked: unlockedCount
    };
  }

  // 스트릭 정보 가져오기
  async getStreakInfo(userId) {
    const achievement = await this.getOrCreateAchievement(userId);

    return {
      currentStreak: achievement.streak.current,
      longestStreak: achievement.streak.longest,
      lastStudyDate: achievement.streak.lastStudyDate
    };
  }

  // 레벨 정보 가져오기
  async getLevelInfo(userId) {
    const achievement = await this.getOrCreateAchievement(userId);

    return {
      level: achievement.level,
      experience: achievement.experience,
      experienceToNextLevel: achievement.getExperienceToNextLevel(),
      totalStudyHours: achievement.totalStudyHours
    };
  }

  // 업적 개요 가져오기
  async getAchievementOverview(userId) {
    const achievement = await this.getOrCreateAchievement(userId);

    // 최근 획득한 배지 (최대 5개)
    const recentBadges = achievement.badges
      .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
      .slice(0, 5)
      .map(b => {
        const badgeInfo = getBadgeById(b.badgeId);
        return {
          ...badgeInfo,
          unlockedAt: b.unlockedAt
        };
      });

    return {
      level: achievement.level,
      experience: achievement.experience,
      experienceToNextLevel: achievement.getExperienceToNextLevel(),
      streak: achievement.streak.current,
      totalBadges: achievement.badges.length,
      recentBadges
    };
  }
}

module.exports = new AchievementService();

// 배지 정의
const BADGES = {
  first_step: {
    id: 'first_step',
    name: '첫 걸음',
    description: '첫 학습 기록을 작성했습니다',
    icon: '🎯',
    condition: 'totalStudyRecords >= 1'
  },
  early_bird: {
    id: 'early_bird',
    name: '얼리버드',
    description: '아침 6시 전에 학습을 시작했습니다',
    icon: '🌅',
    condition: 'hasEarlyMorningStudy'
  },
  night_owl: {
    id: 'night_owl',
    name: '올빼미',
    description: '밤 11시 이후에 학습했습니다',
    icon: '🦉',
    condition: 'hasLateNightStudy'
  },
  week_warrior: {
    id: 'week_warrior',
    name: '일주일 전사',
    description: '7일 연속으로 학습했습니다',
    icon: '🔥',
    condition: 'streak >= 7'
  },
  month_master: {
    id: 'month_master',
    name: '한 달의 달인',
    description: '30일 연속으로 학습했습니다',
    icon: '💪',
    condition: 'streak >= 30'
  },
  study_marathon: {
    id: 'study_marathon',
    name: '학습 마라톤',
    description: '한 번에 3시간 이상 학습했습니다',
    icon: '🏃',
    condition: 'hasLongSession'
  },
  ten_hours: {
    id: 'ten_hours',
    name: '10시간 달성',
    description: '총 10시간 이상 학습했습니다',
    icon: '⏰',
    condition: 'totalStudyHours >= 10'
  },
  fifty_hours: {
    id: 'fifty_hours',
    name: '50시간 달성',
    description: '총 50시간 이상 학습했습니다',
    icon: '📚',
    condition: 'totalStudyHours >= 50'
  },
  hundred_hours: {
    id: 'hundred_hours',
    name: '100시간 달성',
    description: '총 100시간 이상 학습했습니다',
    icon: '🎓',
    condition: 'totalStudyHours >= 100'
  },
  five_hundred_hours: {
    id: 'five_hundred_hours',
    name: '500시간 달성',
    description: '총 500시간 이상 학습했습니다',
    icon: '👑',
    condition: 'totalStudyHours >= 500'
  },
  community_starter: {
    id: 'community_starter',
    name: '커뮤니티 시작',
    description: '첫 게시글을 작성했습니다',
    icon: '✍️',
    condition: 'totalPosts >= 1'
  },
  active_member: {
    id: 'active_member',
    name: '활발한 회원',
    description: '게시글 10개를 작성했습니다',
    icon: '📝',
    condition: 'totalPosts >= 10'
  },
  helpful_buddy: {
    id: 'helpful_buddy',
    name: '도움이 되는 친구',
    description: '댓글 50개를 작성했습니다',
    icon: '💬',
    condition: 'totalComments >= 50'
  },
  focus_beginner: {
    id: 'focus_beginner',
    name: '집중 입문',
    description: '집중 세션 10회를 완료했습니다',
    icon: '🎯',
    condition: 'totalFocusSessions >= 10'
  },
  focus_master: {
    id: 'focus_master',
    name: '집중의 달인',
    description: '집중 세션 100회를 완료했습니다',
    icon: '⚡',
    condition: 'totalFocusSessions >= 100'
  },
  perfect_understanding: {
    id: 'perfect_understanding',
    name: '완벽한 이해',
    description: '이해도 5점 기록을 50회 달성했습니다',
    icon: '⭐',
    condition: 'perfectUnderstandingCount >= 50'
  },
  level_5: {
    id: 'level_5',
    name: '레벨 5 달성',
    description: '레벨 5에 도달했습니다',
    icon: '🏅',
    condition: 'level >= 5'
  },
  level_10: {
    id: 'level_10',
    name: '레벨 10 달성',
    description: '레벨 10에 도달했습니다',
    icon: '🏆',
    condition: 'level >= 10'
  },
  level_20: {
    id: 'level_20',
    name: '레벨 20 달성',
    description: '레벨 20에 도달했습니다',
    icon: '💎',
    condition: 'level >= 20'
  }
};

// 배지 목록을 배열로 반환
const getAllBadges = () => {
  return Object.values(BADGES);
};

// 특정 배지 정보 가져오기
const getBadgeById = (badgeId) => {
  return BADGES[badgeId] || null;
};

module.exports = {
  BADGES,
  getAllBadges,
  getBadgeById
};

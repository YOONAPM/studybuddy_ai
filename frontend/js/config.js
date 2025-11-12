// API 설정
const CONFIG = {
  // API Base URL
  API_URL: window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api/v1'
    : 'https://yoonajung-studybuddy-ai-backend.onrender.com/api/v1',

  // LocalStorage 키
  STORAGE_KEYS: {
    AUTH_TOKEN: 'studybuddy_auth_token',
    USER_DATA: 'studybuddy_user_data',
    THEME: 'studybuddy_theme',
    PENDING_RECORDS: 'studybuddy_pending_records'
  },

  // API 타임아웃 (밀리초)
  API_TIMEOUT: 10000,

  // AI 코칭 응답 최대 대기 시간
  AI_RESPONSE_TIMEOUT: 5000,

  // Polling 간격 (커뮤니티 업데이트)
  POLLING_INTERVAL: 30000,

  // 집중도 체크인 간격 (밀리초)
  FOCUS_CHECKIN_INTERVAL: 30 * 60 * 1000, // 30분

  // 페이지 경로
  PAGES: {
    INDEX: 'index.html',
    LOGIN: 'login.html',
    SIGNUP: 'signup.html',
    ONBOARDING: 'onboarding.html',
    DASHBOARD: 'dashboard.html',
    STUDY_PLANNER: 'study-planner.html',
    STUDY_RECORD: 'study-record.html',
    PROGRESS: 'progress.html',
    AI_COACH: 'ai-coach.html',
    LIFE_RECORD: 'life-record.html',
    FOCUS_TIMER: 'focus-timer.html',
    COMMUNITY: 'community.html',
    COMMUNITY_DETAIL: 'community-detail.html',
    POST_DETAIL: 'post-detail.html',
    POST_CREATE: 'post-create.html',
    PROFILE: 'profile.html'
  },

  // Chart.js 기본 색상
  CHART_COLORS: {
    PRIMARY: '#4CAF50',
    SECONDARY: '#2196F3',
    SUCCESS: '#8BC34A',
    WARNING: '#FFC107',
    DANGER: '#F44336',
    INFO: '#00BCD4',
    SUBJECTS: [
      '#FF6384',
      '#36A2EB',
      '#FFCE56',
      '#4BC0C0',
      '#9966FF',
      '#FF9F40',
      '#FF6384',
      '#C9CBCF'
    ]
  },

  // 날짜 포맷
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: 'HH:mm',
  DATETIME_FORMAT: 'YYYY-MM-DD HH:mm',

  // 디버그 모드
  DEBUG: window.location.hostname === 'localhost'
};

// 환경별 설정 오버라이드
if (CONFIG.DEBUG) {
  console.info('StudyBuddy AI - Development Mode');
  console.info('API URL:', CONFIG.API_URL);
}

// Config를 전역으로 노출 (ES6 모듈 환경이 아닌 경우)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}

// ES6 모듈 환경
export default CONFIG;

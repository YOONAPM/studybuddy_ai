import { API_URL } from '../config.js';

// API 호출 헬퍼 함수
async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('token');

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    }
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      window.location.href = '/login.html';
      throw new Error('Unauthorized');
    }
    const error = await response.json();
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
}

// Toast 알림 표시
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      container.removeChild(toast);
    }, 300);
  }, 3000);
}

// 로딩 표시
function showLoading() {
  document.getElementById('loading-overlay').classList.remove('hidden');
}

function hideLoading() {
  document.getElementById('loading-overlay').classList.add('hidden');
}

// 레벨 정보 로드
async function loadLevelInfo() {
  try {
    const data = await apiCall('/achievements/level');

    // 레벨 표시
    document.getElementById('current-level').textContent = `Lv. ${data.level}`;
    document.getElementById('total-exp').textContent = data.experience.toLocaleString();
    document.getElementById('total-hours').textContent = `${Math.floor(data.totalStudyHours)}h`;

    // 경험치 바 업데이트
    const expNeeded = data.experienceToNextLevel;
    const currentLevelExp = data.experience - Math.pow(data.level - 1, 2) * 50;
    const expForLevel = Math.pow(data.level, 2) * 50 - Math.pow(data.level - 1, 2) * 50;
    const percentage = (currentLevelExp / expForLevel) * 100;

    document.getElementById('exp-bar').style.width = `${percentage}%`;
    document.getElementById('exp-percentage').textContent = `${Math.floor(percentage)}%`;
    document.getElementById('exp-text').textContent =
      `${currentLevelExp.toLocaleString()} / ${expForLevel.toLocaleString()} XP`;

  } catch (error) {
    console.error('Failed to load level info:', error);
    showToast('레벨 정보를 불러오는데 실패했습니다', 'error');
  }
}

// 스트릭 정보 로드
async function loadStreakInfo() {
  try {
    const data = await apiCall('/achievements/streak');
    document.getElementById('current-streak').textContent = `${data.currentStreak}🔥`;
  } catch (error) {
    console.error('Failed to load streak info:', error);
  }
}

// 배지 목록 로드
async function loadBadges(filter = 'all') {
  try {
    const data = await apiCall('/achievements/badges');
    const badgeGrid = document.getElementById('badge-grid');
    const noBadges = document.getElementById('no-badges');

    // 배지 개수 표시
    document.getElementById('total-badges').textContent = data.unlocked;
    document.getElementById('badge-count').textContent = `${data.unlocked} / ${data.total} 획득`;

    // 필터링
    let filteredBadges = data.badges;
    if (filter === 'unlocked') {
      filteredBadges = data.badges.filter(b => b.isUnlocked);
    } else if (filter === 'locked') {
      filteredBadges = data.badges.filter(b => !b.isUnlocked);
    }

    // 배지 카드 생성
    if (filteredBadges.length === 0) {
      badgeGrid.innerHTML = '';
      noBadges.classList.remove('hidden');
    } else {
      noBadges.classList.add('hidden');
      badgeGrid.innerHTML = filteredBadges.map(badge => {
        const unlockedClass = badge.isUnlocked ? 'unlocked' : 'locked';
        const unlockedDate = badge.unlockedAt ?
          `<div class="badge-date">획득: ${new Date(badge.unlockedAt).toLocaleDateString('ko-KR')}</div>` : '';

        return `
          <div class="badge-card ${unlockedClass}">
            <div class="badge-icon">${badge.icon}</div>
            <div class="badge-name">${badge.name}</div>
            <div class="badge-description">${badge.description}</div>
            ${unlockedDate}
          </div>
        `;
      }).join('');
    }

  } catch (error) {
    console.error('Failed to load badges:', error);
    showToast('배지 정보를 불러오는데 실패했습니다', 'error');
  }
}

// 업적 체크 (배지 언락, 경험치 업데이트)
async function checkAchievements() {
  try {
    const data = await apiCall('/achievements/check', {
      method: 'POST'
    });

    // 새로운 배지가 있으면 알림
    if (data.newBadges && data.newBadges.length > 0) {
      data.newBadges.forEach(badge => {
        showToast(`🎉 새로운 배지 획득: ${badge.name}!`, 'success');
      });
    }

    // 레벨업했으면 알림
    if (data.leveledUp) {
      showToast(`🎊 레벨업! Lv.${data.currentLevel}`, 'success');
    }

  } catch (error) {
    console.error('Failed to check achievements:', error);
  }
}

// 필터 버튼 이벤트
function setupFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      // 활성 버튼 변경
      filterButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      // 필터 적용
      const filter = button.dataset.filter;
      loadBadges(filter);
    });
  });
}

// 초기화
async function init() {
  // 로그인 체크
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  showLoading();

  try {
    // 업적 체크 및 업데이트
    await checkAchievements();

    // 모든 정보 로드
    await Promise.all([
      loadLevelInfo(),
      loadStreakInfo(),
      loadBadges()
    ]);

    // 필터 설정
    setupFilters();

  } catch (error) {
    console.error('Initialization error:', error);
    showToast('페이지를 불러오는데 실패했습니다', 'error');
  } finally {
    hideLoading();
  }
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', init);

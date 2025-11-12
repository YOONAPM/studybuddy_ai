import CONFIG from '../config.js';

// Toast 알림 함수
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast toast-${type} show`;
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// API 호출 함수
async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    }
  };

  const response = await fetch(`${CONFIG.API_URL}${endpoint}`, {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      window.location.href = 'login.html';
      throw new Error('Unauthorized');
    }
    const error = await response.json();
    throw new Error(error.message || 'API request failed');
  }

  return response.json();
}

// 인증 확인
function checkAuth() {
  const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  if (!token) {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// 전역 변수
let currentFilter = 'all';
let currentRecordType = 'sleep';
let allRecords = [];

// 별점 시스템 초기화
function initRatingStars() {
  document.querySelectorAll('.rating-stars').forEach(container => {
    const stars = container.querySelectorAll('.star');
    const inputId = container.nextElementSibling?.id;

    if (!inputId) return;

    stars.forEach((star, index) => {
      star.addEventListener('click', () => {
        const value = parseInt(star.dataset.value);
        document.getElementById(inputId).value = value;

        // 별점 UI 업데이트
        stars.forEach((s, i) => {
          if (i < value) {
            s.classList.add('active');
          } else {
            s.classList.remove('active');
          }
        });
      });

      star.addEventListener('mouseenter', () => {
        const value = parseInt(star.dataset.value);
        stars.forEach((s, i) => {
          if (i < value) {
            s.style.color = '#FFD700';
          } else {
            s.style.color = '#ddd';
          }
        });
      });
    });

    container.addEventListener('mouseleave', () => {
      const currentValue = parseInt(document.getElementById(inputId).value) || 0;
      stars.forEach((s, i) => {
        if (i < currentValue) {
          s.style.color = '#FFD700';
        } else {
          s.style.color = '#ddd';
        }
      });
    });
  });
}

// 탭 전환
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const forms = document.querySelectorAll('.record-form');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      currentRecordType = type;

      // 탭 활성화
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // 폼 표시
      forms.forEach(form => form.style.display = 'none');
      document.getElementById(`${type}Form`).style.display = 'block';

      // 별점 리셋
      document.querySelectorAll('.rating-stars .star').forEach(s => s.classList.remove('active'));
      document.querySelectorAll('.rating-stars').forEach(container => {
        const inputId = container.nextElementSibling?.id;
        if (inputId) {
          document.getElementById(inputId).value = '';
        }
      });
    });
  });
}

// 수면 기록 제출
async function handleSleepSubmit(e) {
  e.preventDefault();

  const date = document.getElementById('sleepDate').value;
  const duration = parseFloat(document.getElementById('sleepDuration').value);
  const quality = parseInt(document.getElementById('sleepQuality').value);
  const notes = document.getElementById('sleepNotes').value;

  if (!date || !duration || !quality) {
    showToast('모든 필수 항목을 입력해주세요.', 'error');
    return;
  }

  try {
    const response = await apiCall('/life-records', {
      method: 'POST',
      body: JSON.stringify({
        type: 'sleep',
        date,
        duration,
        quality,
        notes
      })
    });

    if (response.success) {
      showToast('수면 기록이 저장되었습니다.', 'success');
      document.getElementById('sleepRecordForm').reset();
      document.querySelectorAll('.rating-stars .star').forEach(s => s.classList.remove('active'));
      document.getElementById('sleepQuality').value = '';
      await loadAnalytics();
      await loadRecentRecords();
    }
  } catch (error) {
    console.error('Sleep record error:', error);
    showToast(error.message || '기록 저장에 실패했습니다.', 'error');
  }
}

// 식사 기록 제출
async function handleMealSubmit(e) {
  e.preventDefault();

  const date = document.getElementById('mealDate').value;
  const mealType = document.getElementById('mealType').value;
  const quality = parseInt(document.getElementById('mealQuality').value);
  const notes = document.getElementById('mealNotes').value;

  if (!date || !mealType || !quality) {
    showToast('모든 필수 항목을 입력해주세요.', 'error');
    return;
  }

  try {
    const response = await apiCall('/life-records', {
      method: 'POST',
      body: JSON.stringify({
        type: 'meal',
        date,
        mealType,
        quality,
        notes
      })
    });

    if (response.success) {
      showToast('식사 기록이 저장되었습니다.', 'success');
      document.getElementById('mealRecordForm').reset();
      document.querySelectorAll('.rating-stars .star').forEach(s => s.classList.remove('active'));
      document.getElementById('mealQuality').value = '';
      await loadAnalytics();
      await loadRecentRecords();
    }
  } catch (error) {
    console.error('Meal record error:', error);
    showToast(error.message || '기록 저장에 실패했습니다.', 'error');
  }
}

// 운동 기록 제출
async function handleExerciseSubmit(e) {
  e.preventDefault();

  const date = document.getElementById('exerciseDate').value;
  const exerciseType = document.getElementById('exerciseType').value;
  const duration = parseFloat(document.getElementById('exerciseDuration').value);
  const intensity = parseInt(document.getElementById('exerciseIntensity').value);
  const notes = document.getElementById('exerciseNotes').value;

  if (!date || !exerciseType || !duration || !intensity) {
    showToast('모든 필수 항목을 입력해주세요.', 'error');
    return;
  }

  try {
    const response = await apiCall('/life-records', {
      method: 'POST',
      body: JSON.stringify({
        type: 'exercise',
        date,
        exerciseType,
        duration,
        intensity,
        notes
      })
    });

    if (response.success) {
      showToast('운동 기록이 저장되었습니다.', 'success');
      document.getElementById('exerciseRecordForm').reset();
      document.querySelectorAll('.rating-stars .star').forEach(s => s.classList.remove('active'));
      document.getElementById('exerciseIntensity').value = '';
      await loadAnalytics();
      await loadRecentRecords();
    }
  } catch (error) {
    console.error('Exercise record error:', error);
    showToast(error.message || '기록 저장에 실패했습니다.', 'error');
  }
}

// 분석 데이터 로드
async function loadAnalytics() {
  try {
    const response = await apiCall('/life-records/analytics');

    if (response.success) {
      const { sleep, meals, exercise } = response.analytics;

      // 수면 분석
      document.getElementById('avgSleepDuration').textContent =
        sleep.averageDuration ? `${sleep.averageDuration.toFixed(1)}시간` : '-';
      document.getElementById('avgSleepQuality').textContent =
        sleep.averageQuality ? `${sleep.averageQuality.toFixed(1)}/5` : '-';
      document.getElementById('totalSleepRecords').textContent =
        `${sleep.totalRecords}회`;

      // 식사 분석
      document.getElementById('avgMealQuality').textContent =
        meals.averageQuality ? `${meals.averageQuality.toFixed(1)}/5` : '-';
      document.getElementById('totalMealRecords').textContent =
        `${meals.totalRecords}회`;

      const mostMealType = Object.entries(meals.byMealType || {})
        .sort((a, b) => b[1] - a[1])[0];
      const mealTypeNames = {
        breakfast: '아침',
        lunch: '점심',
        dinner: '저녁',
        snack: '간식'
      };
      document.getElementById('mostMealType').textContent =
        mostMealType ? mealTypeNames[mostMealType[0]] : '-';

      // 운동 분석
      document.getElementById('totalExerciseDuration').textContent =
        exercise.totalDuration ? `${exercise.totalDuration.toFixed(1)}시간` : '-';
      document.getElementById('avgExerciseIntensity').textContent =
        exercise.averageIntensity ? `${exercise.averageIntensity.toFixed(1)}/5` : '-';
      document.getElementById('totalExerciseRecords').textContent =
        `${exercise.totalRecords}회`;
    }
  } catch (error) {
    console.error('Load analytics error:', error);
  }
}

// 최근 기록 로드
async function loadRecentRecords() {
  try {
    const response = await apiCall('/life-records');

    if (response.success) {
      allRecords = response.records;
      displayRecords();
    }
  } catch (error) {
    console.error('Load records error:', error);
  }
}

// 기록 표시
function displayRecords() {
  const container = document.getElementById('recentRecords');

  const filteredRecords = currentFilter === 'all'
    ? allRecords
    : allRecords.filter(r => r.type === currentFilter);

  if (filteredRecords.length === 0) {
    container.innerHTML = '<p class="text-muted">기록이 없습니다.</p>';
    return;
  }

  const typeIcons = {
    sleep: '💤',
    meal: '🍽️',
    exercise: '💪'
  };

  const typeTitles = {
    sleep: '수면',
    meal: '식사',
    exercise: '운동'
  };

  const mealTypeNames = {
    breakfast: '아침',
    lunch: '점심',
    dinner: '저녁',
    snack: '간식'
  };

  container.innerHTML = filteredRecords.map(record => {
    let details = '';

    if (record.type === 'sleep') {
      details = `${record.duration}시간 | 품질: ${record.quality}/5`;
    } else if (record.type === 'meal') {
      details = `${mealTypeNames[record.mealType]} | 품질: ${record.quality}/5`;
    } else if (record.type === 'exercise') {
      details = `${record.exerciseType} ${record.duration}시간 | 강도: ${record.intensity}/5`;
    }

    const date = new Date(record.date).toLocaleDateString('ko-KR');

    return `
      <div class="record-item ${record.type}">
        <div class="record-info">
          <div>
            <span class="record-type">${typeIcons[record.type]}</span>
            <span class="record-title">${typeTitles[record.type]}</span>
          </div>
          <div class="record-details">${details}</div>
          ${record.notes ? `<div class="record-details" style="font-style: italic; color: #888;">${record.notes}</div>` : ''}
          <div class="record-date">${date}</div>
        </div>
        <div class="record-actions">
          <button class="btn-small btn-delete" onclick="window.deleteRecord('${record._id || record.id}')">삭제</button>
        </div>
      </div>
    `;
  }).join('');
}

// 기록 삭제
async function deleteRecord(id) {
  if (!confirm('정말 이 기록을 삭제하시겠습니까?')) {
    return;
  }

  try {
    const response = await apiCall(`/life-records/${id}`, {
      method: 'DELETE'
    });

    if (response.success) {
      showToast('기록이 삭제되었습니다.', 'success');
      await loadAnalytics();
      await loadRecentRecords();
    }
  } catch (error) {
    console.error('Delete record error:', error);
    showToast(error.message || '기록 삭제에 실패했습니다.', 'error');
  }
}

// 필터 초기화
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;

      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      displayRecords();
    });
  });
}

// 오늘 날짜로 초기화
function setTodayDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('sleepDate').value = today;
  document.getElementById('mealDate').value = today;
  document.getElementById('exerciseDate').value = today;
}

// 페이지 초기화
async function init() {
  if (!checkAuth()) {
    window.location.href = 'login.html';
    return;
  }

  // 로그아웃 버튼
  document.getElementById('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    logout();
  });

  // 오늘 날짜 설정
  setTodayDate();

  // 별점 시스템 초기화
  initRatingStars();

  // 탭 초기화
  initTabs();

  // 필터 초기화
  initFilters();

  // 폼 제출 핸들러
  document.getElementById('sleepRecordForm').addEventListener('submit', handleSleepSubmit);
  document.getElementById('mealRecordForm').addEventListener('submit', handleMealSubmit);
  document.getElementById('exerciseRecordForm').addEventListener('submit', handleExerciseSubmit);

  // 전역 함수로 등록 (삭제용)
  window.deleteRecord = deleteRecord;

  // 데이터 로드
  await loadAnalytics();
  await loadRecentRecords();
}

// DOM 로드 완료 후 초기화
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

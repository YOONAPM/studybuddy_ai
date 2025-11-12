import CONFIG from '../config.js';

const toastContainer = document.getElementById('toast-container');
const loadingOverlay = document.getElementById('loading-overlay');
const sessionSetup = document.getElementById('session-setup');
const timerActive = document.getElementById('timer-active');
const timerDisplay = document.getElementById('timer-display');
const sessionTypeLabel = document.getElementById('session-type-label');
const sessionSubjectLabel = document.getElementById('session-subject-label');
const focusSubjectSelect = document.getElementById('focus-subject');
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const stopBtn = document.getElementById('stop-btn');
const customDurationInput = document.getElementById('custom-duration');

let currentSession = null;
let timerInterval = null;
let remainingSeconds = 0;
let isPaused = false;
let selectedDuration = 25;
let selectedType = 'focus';

// Toast 알림
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ'}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close">×</button>
  `;

  toastContainer.appendChild(toast);

  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.remove();
  });

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// 로딩 표시/숨김
function showLoading() {
  loadingOverlay.classList.remove('hidden');
}

function hideLoading() {
  loadingOverlay.classList.add('hidden');
}

// 과목 로드
async function loadSubjects() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/study-plans/active`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.status === 404) {
      return;
    }

    if (!response.ok) {
      throw new Error('Failed to load study plan');
    }

    const result = await response.json();
    const plan = result.plan;

    // 과목 select 옵션 추가
    const subjects = plan.dailySchedule?.subjects || [];
    subjects.forEach(subject => {
      const option = document.createElement('option');
      option.value = subject.name;
      option.textContent = subject.name;
      focusSubjectSelect.appendChild(option);
    });

  } catch (error) {
    console.error('Load subjects error:', error);
  }
}

// 오늘의 통계 로드
async function loadTodayStats() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const response = await fetch(
      `${CONFIG.API_URL}/focus-sessions/stats?startDate=${today.toISOString()}&endDate=${tomorrow.toISOString()}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to load stats');
    }

    const result = await response.json();
    const stats = result.stats;

    // 통계 표시
    document.getElementById('today-sessions').textContent = stats.totalSessions;
    document.getElementById('today-minutes').textContent = `${stats.totalMinutes}m`;
    document.getElementById('completion-rate').textContent = `${stats.completionRate}%`;

  } catch (error) {
    console.error('Load stats error:', error);
  }
}

// 오늘의 세션 목록 로드
async function loadTodaySessions() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const response = await fetch(
      `${CONFIG.API_URL}/focus-sessions?startDate=${today.toISOString()}&endDate=${tomorrow.toISOString()}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to load sessions');
    }

    const result = await response.json();
    const sessions = result.sessions;

    displaySessions(sessions);

  } catch (error) {
    console.error('Load sessions error:', error);
  }
}

// 세션 목록 표시
function displaySessions(sessions) {
  const container = document.getElementById('session-list');
  container.innerHTML = '';

  if (sessions.length === 0) {
    container.innerHTML = '<li style="text-align: center; color: var(--text-secondary); padding: 2rem;">아직 세션이 없습니다</li>';
    return;
  }

  sessions.forEach(session => {
    const li = document.createElement('li');
    li.className = 'session-item';

    if (session.completed) {
      li.classList.add('session-completed');
    } else if (session.status === 'cancelled') {
      li.classList.add('session-cancelled');
    }

    const startTime = new Date(session.startTime);
    const timeStr = startTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });

    const statusText = session.completed ? '✓ 완료' : session.status === 'cancelled' ? '✗ 중단' : '진행중';
    const statusColor = session.completed ? 'var(--success-color)' : session.status === 'cancelled' ? 'var(--gray-400)' : 'var(--primary-color)';

    li.innerHTML = `
      <div>
        <div style="font-weight: 600;">${session.subject} - ${session.type === 'focus' ? '집중' : '휴식'} ${session.duration}분</div>
        <div style="font-size: 0.875rem; color: var(--text-secondary);">${timeStr} · ${session.actualDuration || session.duration}분 진행</div>
      </div>
      <div style="color: ${statusColor}; font-weight: 600;">${statusText}</div>
    `;

    container.appendChild(li);
  });
}

// 타이머 표시 업데이트
function updateTimerDisplay() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// 타이머 시작
function startTimer() {
  timerInterval = setInterval(() => {
    if (!isPaused) {
      remainingSeconds--;
      updateTimerDisplay();

      if (remainingSeconds <= 0) {
        completeSession(true);
      }
    }
  }, 1000);
}

// 세션 시작
async function startSession() {
  const subject = focusSubjectSelect.value;

  if (!subject && selectedType === 'focus') {
    showToast('과목을 선택해주세요', 'error');
    return;
  }

  const customDuration = parseInt(customDurationInput.value);
  const duration = customDuration || selectedDuration;

  if (duration < 1 || duration > 120) {
    showToast('시간은 1~120분 사이여야 합니다', 'error');
    return;
  }

  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/focus-sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        subject: subject || '휴식',
        duration,
        type: selectedType
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '세션 시작에 실패했습니다');
    }

    currentSession = result.session;

    // UI 전환
    sessionSetup.classList.add('hidden');
    timerActive.classList.remove('hidden');

    // 타이머 설정
    remainingSeconds = duration * 60;
    sessionTypeLabel.textContent = selectedType === 'focus' ? '집중 중' : '휴식 중';
    sessionSubjectLabel.textContent = subject || '휴식';
    updateTimerDisplay();

    // 타이머 시작
    startTimer();

    // 알림 권한 요청
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    hideLoading();

  } catch (error) {
    console.error('Start session error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
}

// 세션 완료
async function completeSession(completed = false) {
  if (!currentSession) return;

  clearInterval(timerInterval);

  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const totalDuration = currentSession.duration;
    const actualDuration = Math.floor((totalDuration * 60 - remainingSeconds) / 60);

    const response = await fetch(`${CONFIG.API_URL}/focus-sessions/${currentSession._id}/complete`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        actualDuration: actualDuration || 1,
        completed: completed,
        interruptions: 0
      })
    });

    if (!response.ok) {
      throw new Error('Failed to complete session');
    }

    // 완료 알림
    if (completed) {
      showToast('세션 완료! 잘하셨습니다 🎉', 'success');

      // 브라우저 알림
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('세션 완료!', {
          body: `${currentSession.subject} ${currentSession.duration}분 세션이 완료되었습니다.`,
          icon: '/favicon.ico'
        });
      }

      // 소리 재생 (선택사항)
      playCompletionSound();
    } else {
      showToast('세션이 중단되었습니다', 'info');
    }

    // UI 리셋
    resetUI();

    // 통계 및 목록 새로고침
    await loadTodayStats();
    await loadTodaySessions();

  } catch (error) {
    console.error('Complete session error:', error);
    showToast('세션 완료 처리에 실패했습니다', 'error');
  }
}

// 완료 사운드 재생
function playCompletionSound() {
  const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZUQ8PU6Ll8qxfGgo8ltzy0IAuBSd+y/DemkQMEnS36OqlWRINSqXh8bllGgZAmNryz38yBSp90PDetjcGF2q87+OUSQ0NUarg8K1eGwlHn+Hxu20dBj+U2/LOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRAsTc7Xp7aVaGQ1Lq+P0um0eB0SW3PLOhC8GJX7K8N6aRA==');
  audio.play().catch(e => console.log('Audio play failed:', e));
}

// UI 리셋
function resetUI() {
  sessionSetup.classList.remove('hidden');
  timerActive.classList.add('hidden');
  currentSession = null;
  remainingSeconds = 0;
  isPaused = false;
  pauseBtn.textContent = '일시정지';
}

// 일시정지/재개
pauseBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? '재개' : '일시정지';
});

// 중단
stopBtn.addEventListener('click', () => {
  if (confirm('정말 중단하시겠습니까?')) {
    completeSession(false);
  }
});

// 프리셋 버튼
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedDuration = parseInt(btn.dataset.minutes);
    selectedType = btn.dataset.type;
    customDurationInput.value = '';
  });
});

// 시작 버튼
startBtn.addEventListener('click', startSession);

// 페이지 로드 시 실행
window.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  if (!token) {
    showToast('로그인이 필요합니다', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
    return;
  }

  await loadSubjects();
  await loadTodayStats();
  await loadTodaySessions();
});

import CONFIG from '../config.js';

const toastContainer = document.getElementById('toast-container');
const loadingOverlay = document.getElementById('loading-overlay');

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

// 사용자 정보 로드
function loadUserInfo() {
  const userData = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_DATA);
  if (userData) {
    try {
      const user = JSON.parse(userData);
      document.getElementById('user-name').textContent = user.name || '사용자';
    } catch (error) {
      console.error('Failed to parse user data:', error);
    }
  }
}

// 활성 학습 계획 로드
async function loadActiveStudyPlan() {
  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      throw new Error('No authentication token');
    }

    const response = await fetch(`${CONFIG.API_URL}/study-plans/active`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.status === 404) {
      // 학습 계획이 없음
      document.getElementById('no-plan').classList.remove('hidden');
      document.getElementById('dashboard-content').classList.add('hidden');
      hideLoading();
      return;
    }

    if (!response.ok) {
      throw new Error('Failed to load study plan');
    }

    const result = await response.json();
    const plan = result.plan;

    // 전역 변수에 저장
    currentPlan = plan;

    // 대시보드 표시
    document.getElementById('no-plan').classList.add('hidden');
    document.getElementById('dashboard-content').classList.remove('hidden');

    // 계획 수정 버튼 이벤트 리스너 설정 (계획이 로드된 후)
    setupEditPlanButton();

    // 통계 표시
    displayStats(plan);

    // 오늘의 학습 계획 표시
    displayTodaySchedule(plan);

    // 진도율 로드 및 차트 표시
    await loadProgress(plan._id);

    hideLoading();
  } catch (error) {
    console.error('Load study plan error:', error);
    hideLoading();

    if (error.message === 'No authentication token') {
      showToast('로그인이 필요합니다', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    } else {
      showToast('학습 계획을 불러오는데 실패했습니다', 'error');
    }
  }
}

// 통계 표시
function displayStats(plan) {
  // 오늘 목표 시간
  document.getElementById('today-hours').textContent = `${plan.availableHours}h`;

  // 오늘 목표 시간 카드 클릭 이벤트
  const todayHoursCard = document.getElementById('today-hours-card');
  if (todayHoursCard) {
    todayHoursCard.onclick = () => editTodayHours();
  }

  // D-Day 계산
  if (plan.goal.targetDate) {
    const targetDate = new Date(plan.goal.targetDate);
    const today = new Date();
    const daysRemaining = Math.ceil((targetDate - today) / (1000 * 60 * 60 * 24));

    if (daysRemaining > 0) {
      document.getElementById('days-remaining').textContent = `D-${daysRemaining}`;
    } else if (daysRemaining === 0) {
      document.getElementById('days-remaining').textContent = 'D-Day';
    } else {
      document.getElementById('days-remaining').textContent = '시험 종료';
    }
  } else {
    document.getElementById('days-remaining').textContent = '-';
  }
}

// 오늘의 학습 계획 표시
function displayTodaySchedule(plan) {
  const scheduleContainer = document.getElementById('today-schedule');
  scheduleContainer.innerHTML = '';

  if (!plan.dailySchedule || !plan.dailySchedule.subjects) {
    scheduleContainer.innerHTML = '<li style="text-align: center; color: var(--text-secondary);">학습 계획이 없습니다</li>';
    return;
  }

  // 우선순위 순으로 정렬
  const subjects = [...plan.dailySchedule.subjects].sort((a, b) => a.priority - b.priority);

  subjects.forEach(subject => {
    const li = document.createElement('li');
    li.className = 'schedule-item';
    li.innerHTML = `
      <div class="schedule-item-header">
        <div class="subject-name">${subject.name}</div>
        <div class="subject-hours">${subject.hours}시간</div>
      </div>
      ${subject.weeklyGoal ? `<div class="text-secondary" style="font-size: 0.875rem;">📌 ${subject.weeklyGoal}</div>` : ''}
      ${subject.studyMethod ? `<div class="text-secondary" style="font-size: 0.875rem; margin-top: 0.25rem;">💡 ${subject.studyMethod}</div>` : ''}
    `;
    scheduleContainer.appendChild(li);
  });
}

// 진도율 로드
async function loadProgress(planId) {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/study-plans/${planId}/progress`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load progress');
    }

    const result = await response.json();
    const progress = result.progress;

    // 주간 진도율 표시
    document.getElementById('week-progress').textContent = `${progress.completionRate}%`;

    // 차트 표시
    displayWeeklyChart(progress);

  } catch (error) {
    console.error('Load progress error:', error);
    // 진도율 로드 실패는 치명적이지 않으므로 기본값 표시
    document.getElementById('week-progress').textContent = '0%';
  }
}

// 주간 차트 표시
function displayWeeklyChart(progress) {
  const ctx = document.getElementById('weekly-chart');

  // 기존 차트가 있으면 파괴
  if (weeklyChart) {
    weeklyChart.destroy();
  }

  // 과목별 데이터
  const labels = progress.subjectProgress?.map(s => s.subject) || [];
  const plannedData = progress.subjectProgress?.map(s => s.plannedHours) || [];
  const studiedData = progress.subjectProgress?.map(s => s.studiedHours) || [];

  weeklyChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: '계획 시간',
          data: plannedData,
          backgroundColor: 'rgba(76, 175, 80, 0.3)',
          borderColor: 'rgba(76, 175, 80, 1)',
          borderWidth: 2
        },
        {
          label: '실제 학습 시간',
          data: studiedData,
          backgroundColor: 'rgba(33, 150, 243, 0.3)',
          borderColor: 'rgba(33, 150, 243, 1)',
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            font: { size: 14 }
          },
          title: {
            display: true,
            text: '시간 (h)',
            font: { size: 14, weight: 'bold' }
          }
        },
        x: {
          ticks: {
            font: { size: 14 }
          }
        }
      },
      plugins: {
        legend: {
          labels: {
            font: { size: 14 }
          }
        }
      }
    }
  });
}

// 전역 변수로 현재 계획 저장
let currentPlan = null;
let weeklyChart = null; // 차트 인스턴스 저장

// 오늘 목표 시간 빠른 수정
async function editTodayHours() {
  if (!currentPlan) {
    showToast('학습 계획을 불러올 수 없습니다', 'error');
    return;
  }

  const currentHours = currentPlan.availableHours || 8;
  const newHours = prompt(`오늘 목표 시간을 입력하세요 (현재: ${currentHours}시간)`, currentHours);

  if (newHours === null) return; // 취소

  const hours = parseInt(newHours);
  if (isNaN(hours) || hours < 1 || hours > 24) {
    showToast('1~24 사이의 숫자를 입력해주세요', 'error');
    return;
  }

  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    const response = await fetch(`${CONFIG.API_URL}/study-plans/${currentPlan._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        availableHours: hours
      })
    });

    if (!response.ok) {
      throw new Error('Failed to update available hours');
    }

    showToast('목표 시간이 수정되었습니다', 'success');

    // 대시보드 새로고침
    await loadActiveStudyPlan();

  } catch (error) {
    console.error('Update hours error:', error);
    showToast('목표 시간 수정에 실패했습니다', 'error');
  } finally {
    hideLoading();
  }
}

// 계획 수정 버튼 이벤트 설정
function setupEditPlanButton() {
  const editPlanBtn = document.getElementById('edit-plan-btn');

  if (editPlanBtn) {
    editPlanBtn.onclick = function(e) {
      e.preventDefault();
      openEditPlanModal();
    };
  }
}

// 학습 계획 수정 모달 열기
function openEditPlanModal() {
  if (!currentPlan) {
    showToast('학습 계획을 불러올 수 없습니다', 'error');
    return;
  }

  const modal = document.getElementById('edit-plan-modal');
  const availableHoursInput = document.getElementById('edit-available-hours');
  const subjectsContainer = document.getElementById('subjects-edit-container');

  // 현재 가용 시간 설정
  availableHoursInput.value = currentPlan.availableHours || 8;

  // 과목별 시간 조정 UI 생성
  const subjects = currentPlan.dailySchedule?.subjects || [];
  renderSubjectsList(subjects);

  modal.classList.add('active');
}

// 과목 목록 렌더링
function renderSubjectsList(subjects) {
  const subjectsContainer = document.getElementById('subjects-edit-container');

  subjectsContainer.innerHTML = subjects.map((subject, index) => `
    <div class="subject-edit-item" data-index="${index}" style="display: flex; gap: 0.5rem; align-items: center; margin-bottom: 0.75rem; padding: 0.75rem; background: var(--gray-50); border-radius: var(--radius-sm);">
      <input
        type="text"
        class="form-input subject-name-input"
        value="${subject.name}"
        placeholder="과목명"
        style="flex: 1; min-width: 100px;"
      >
      <input
        type="number"
        class="form-input subject-hours-input"
        value="${subject.hours}"
        min="0.5"
        max="24"
        step="0.5"
        style="width: 80px;"
      >
      <span style="color: var(--text-secondary); white-space: nowrap;">시간</span>
      <button type="button" class="btn-delete-subject" style="background: var(--error-color); color: white; border: none; padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); cursor: pointer; white-space: nowrap;">삭제</button>
    </div>
  `).join('');

  // 삭제 버튼 이벤트 리스너
  document.querySelectorAll('.btn-delete-subject').forEach((btn, index) => {
    btn.onclick = () => deleteSubject(index);
  });
}

// 과목 삭제
function deleteSubject(index) {
  if (!currentPlan || !currentPlan.dailySchedule || !currentPlan.dailySchedule.subjects) return;

  // 현재 DOM에 입력된 값들을 먼저 수집
  const subjectItems = document.querySelectorAll('.subject-edit-item');
  const currentSubjects = Array.from(subjectItems).map((item, idx) => {
    const nameInput = item.querySelector('.subject-name-input');
    const hoursInput = item.querySelector('.subject-hours-input');

    return {
      name: nameInput.value.trim() || '과목명 없음',
      hours: parseFloat(hoursInput.value) || 1,
      priority: idx + 1
    };
  });

  if (currentSubjects.length <= 1) {
    showToast('최소 1개의 과목은 필요합니다', 'error');
    return;
  }

  // 해당 인덱스 삭제
  currentSubjects.splice(index, 1);

  // priority 재조정
  currentSubjects.forEach((subject, idx) => {
    subject.priority = idx + 1;
  });

  // currentPlan 업데이트
  currentPlan.dailySchedule.subjects = currentSubjects;

  // 재렌더링
  renderSubjectsList(currentSubjects);
  showToast('과목이 삭제되었습니다', 'info');
}

// 과목 추가
function addSubject() {
  if (!currentPlan || !currentPlan.dailySchedule) return;

  // 현재 DOM에 입력된 값들을 먼저 수집
  const subjectItems = document.querySelectorAll('.subject-edit-item');
  const currentSubjects = Array.from(subjectItems).map((item, index) => {
    const nameInput = item.querySelector('.subject-name-input');
    const hoursInput = item.querySelector('.subject-hours-input');

    return {
      name: nameInput.value.trim() || '과목명 없음',
      hours: parseFloat(hoursInput.value) || 1,
      priority: index + 1
    };
  });

  // 새 과목 추가
  currentSubjects.push({
    name: '새 과목',
    hours: 1,
    priority: currentSubjects.length + 1
  });

  // currentPlan 업데이트
  currentPlan.dailySchedule.subjects = currentSubjects;

  // 재렌더링
  renderSubjectsList(currentSubjects);
  showToast('과목이 추가되었습니다', 'info');
}

// 모달 닫기
function closeEditPlanModal() {
  document.getElementById('edit-plan-modal').classList.remove('active');
}

// 학습 계획 수정 제출
async function submitEditPlan(event) {
  event.preventDefault();

  if (!currentPlan) {
    showToast('학습 계획을 찾을 수 없습니다', 'error');
    return;
  }

  try {
    showLoading();

    const availableHours = parseInt(document.getElementById('edit-available-hours').value);

    // 과목 정보 수집
    const subjectItems = document.querySelectorAll('.subject-edit-item');
    const subjects = Array.from(subjectItems).map((item, index) => {
      const nameInput = item.querySelector('.subject-name-input');
      const hoursInput = item.querySelector('.subject-hours-input');

      return {
        name: nameInput.value.trim() || '과목명 없음',
        hours: parseFloat(hoursInput.value) || 1,
        priority: index + 1
      };
    });

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    const response = await fetch(`${CONFIG.API_URL}/study-plans/${currentPlan._id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        availableHours,
        dailySchedule: {
          subjects
        }
      })
    });

    if (!response.ok) {
      throw new Error('Failed to update study plan');
    }

    showToast('학습 계획이 수정되었습니다', 'success');
    closeEditPlanModal();

    // 대시보드 새로고침
    await loadActiveStudyPlan();

  } catch (error) {
    console.error('Update plan error:', error);
    showToast('계획 수정에 실패했습니다', 'error');
  } finally {
    hideLoading();
  }
}

// 페이지 로드 시 실행
window.addEventListener('DOMContentLoaded', () => {
  // 프로필 버튼 클릭 이벤트
  const profileBtn = document.getElementById('profileBtn');
  if (profileBtn) {
    profileBtn.addEventListener('click', (e) => {
      e.preventDefault();
      // 로그아웃
      if (confirm('로그아웃 하시겠습니까?')) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
        window.location.href = 'login.html';
      }
    });
  }

  loadUserInfo();
  loadActiveStudyPlan();

  // 모달 닫기 이벤트
  const closeModalBtn = document.getElementById('close-edit-modal');
  const cancelBtn = document.getElementById('cancel-edit-btn');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeEditPlanModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeEditPlanModal);

  // 계획 수정 폼 제출
  const editPlanForm = document.getElementById('edit-plan-form');
  if (editPlanForm) {
    editPlanForm.addEventListener('submit', submitEditPlan);
  }

  // 과목 추가 버튼
  const addSubjectBtn = document.getElementById('add-subject-btn');
  if (addSubjectBtn) {
    addSubjectBtn.addEventListener('click', addSubject);
  }

  // 모달 배경 클릭 시 닫기
  const modal = document.getElementById('edit-plan-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeEditPlanModal();
      }
    });
  }
});

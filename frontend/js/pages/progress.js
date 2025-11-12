import CONFIG from '../config.js';

const toastContainer = document.getElementById('toast-container');
const loadingOverlay = document.getElementById('loading-overlay');

let weeklyChart = null;
let subjectPieChart = null;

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

// 활성 학습 계획 및 진도 로드
async function loadProgressData() {
  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      throw new Error('No authentication token');
    }

    // 활성 학습 계획 조회
    const planResponse = await fetch(`${CONFIG.API_URL}/study-plans/active`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (planResponse.status === 404) {
      document.getElementById('no-plan').classList.remove('hidden');
      document.getElementById('progress-content').classList.add('hidden');
      hideLoading();
      return;
    }

    if (!planResponse.ok) {
      throw new Error('Failed to load study plan');
    }

    const planResult = await planResponse.json();
    const plan = planResult.plan;

    // 진도율 조회
    const progressResponse = await fetch(`${CONFIG.API_URL}/study-plans/${plan._id}/progress`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!progressResponse.ok) {
      throw new Error('Failed to load progress');
    }

    const progressResult = await progressResponse.json();
    const progress = progressResult.progress;

    // 컨텐츠 표시
    document.getElementById('no-plan').classList.add('hidden');
    document.getElementById('progress-content').classList.remove('hidden');

    // 통계 표시
    displayStats(progress);

    // 차트 표시
    displayWeeklyChart(progress);
    displaySubjectPieChart(progress);

    // 과목별 진도율 표시
    displaySubjectProgress(progress);

    // 마일스톤 표시
    displayMilestones(plan);

    hideLoading();

  } catch (error) {
    console.error('Load progress error:', error);
    hideLoading();

    if (error.message === 'No authentication token') {
      showToast('로그인이 필요합니다', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    } else {
      showToast('진도 데이터를 불러오는데 실패했습니다', 'error');
    }
  }
}

// 통계 표시
function displayStats(progress) {
  document.getElementById('completion-rate').textContent = `${progress.completionRate}%`;
  document.getElementById('total-studied').textContent = `${progress.totalStudiedHours}h`;
  document.getElementById('total-planned').textContent = `${progress.totalPlannedHours}h`;
  document.getElementById('days-elapsed').textContent = progress.daysElapsed;
}

// 주간 차트 표시
function displayWeeklyChart(progress) {
  const ctx = document.getElementById('weekly-chart');

  // 기존 차트 제거
  if (weeklyChart) {
    weeklyChart.destroy();
  }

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

// 과목별 학습 시간 파이 차트
function displaySubjectPieChart(progress) {
  const ctx = document.getElementById('subject-pie-chart');

  // 기존 차트 제거
  if (subjectPieChart) {
    subjectPieChart.destroy();
  }

  const labels = progress.subjectProgress?.map(s => s.subject) || [];
  const studiedData = progress.subjectProgress?.map(s => s.studiedHours) || [];

  // 색상 팔레트
  const colors = [
    'rgba(255, 99, 132, 0.8)',
    'rgba(54, 162, 235, 0.8)',
    'rgba(255, 206, 86, 0.8)',
    'rgba(75, 192, 192, 0.8)',
    'rgba(153, 102, 255, 0.8)',
    'rgba(255, 159, 64, 0.8)',
    'rgba(76, 175, 80, 0.8)',
    'rgba(233, 30, 99, 0.8)'
  ];

  subjectPieChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels,
      datasets: [
        {
          data: studiedData,
          backgroundColor: colors.slice(0, labels.length),
          borderWidth: 2,
          borderColor: '#fff'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            font: { size: 14 }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const label = context.label || '';
              const value = context.parsed || 0;
              return `${label}: ${value}h`;
            }
          }
        }
      }
    }
  });
}

// 과목별 진도율 표시
function displaySubjectProgress(progress) {
  const container = document.getElementById('subject-progress');
  container.innerHTML = '';

  if (!progress.subjectProgress || progress.subjectProgress.length === 0) {
    container.innerHTML = '<div style="text-align: center; color: var(--text-secondary);">과목 데이터가 없습니다</div>';
    return;
  }

  progress.subjectProgress.forEach(subject => {
    const item = document.createElement('div');
    item.className = 'subject-progress-item';

    const percentage = Math.round(subject.completionRate);

    item.innerHTML = `
      <div class="subject-name">${subject.subject}</div>
      <div class="progress-bar-container">
        <div class="progress-bar-fill" style="width: ${Math.min(percentage, 100)}%">
          ${percentage}%
        </div>
      </div>
      <div class="progress-hours">
        ${subject.studiedHours}h / ${subject.plannedHours}h
      </div>
    `;

    container.appendChild(item);
  });
}

// 마일스톤 표시
function displayMilestones(plan) {
  const container = document.getElementById('milestones');
  container.innerHTML = '';

  if (!plan.weeklyMilestones || plan.weeklyMilestones.length === 0) {
    container.innerHTML = '<li style="text-align: center; color: var(--text-secondary);">설정된 마일스톤이 없습니다</li>';
    return;
  }

  plan.weeklyMilestones.forEach(milestone => {
    const li = document.createElement('li');
    li.className = 'milestone-item';

    const checkpoints = milestone.checkpoints?.map(cp => `<li>${cp}</li>`).join('') || '';

    li.innerHTML = `
      <div class="milestone-week">Week ${milestone.week}</div>
      <div style="font-weight: 600; margin-bottom: 0.5rem;">${milestone.goal}</div>
      ${checkpoints ? `<ul style="margin-left: 1.5rem; color: var(--text-secondary);">${checkpoints}</ul>` : ''}
    `;

    container.appendChild(li);
  });
}

// 페이지 로드 시 실행
window.addEventListener('DOMContentLoaded', () => {
  loadProgressData();
});

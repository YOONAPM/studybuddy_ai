import CONFIG from '../config.js';

const toastContainer = document.getElementById('toast-container');
const loadingOverlay = document.getElementById('loading-overlay');
const recordForm = document.getElementById('record-form');
const subjectSelect = document.getElementById('subject');
const filterSubjectSelect = document.getElementById('filter-subject');

let activePlanId = null;
let understandingValue = 3;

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

// 이해도 별점 기능
function setupUnderstandingStars() {
  const stars = document.querySelectorAll('.star');
  const understandingInput = document.getElementById('understanding');

  // 초기값 3으로 설정
  updateStars(3);

  stars.forEach(star => {
    star.addEventListener('click', () => {
      const value = parseInt(star.dataset.value);
      understandingValue = value;
      understandingInput.value = value;
      updateStars(value);
    });
  });

  function updateStars(value) {
    stars.forEach(star => {
      const starValue = parseInt(star.dataset.value);
      if (starValue <= value) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });
  }
}

// 활성 학습 계획에서 과목 로드
async function loadSubjects() {
  try {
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
      showToast('활성 학습 계획이 없습니다', 'error');
      setTimeout(() => {
        window.location.href = 'onboarding.html';
      }, 2000);
      return;
    }

    if (!response.ok) {
      throw new Error('Failed to load study plan');
    }

    const result = await response.json();
    const plan = result.plan;
    activePlanId = plan._id;

    // 과목 select 옵션 추가
    const subjects = plan.dailySchedule?.subjects || [];
    subjects.forEach(subject => {
      const option = document.createElement('option');
      option.value = subject.name;
      option.textContent = subject.name;
      subjectSelect.appendChild(option);

      const filterOption = document.createElement('option');
      filterOption.value = subject.name;
      filterOption.textContent = subject.name;
      filterSubjectSelect.appendChild(filterOption);
    });

  } catch (error) {
    console.error('Load subjects error:', error);
    showToast('과목을 불러오는데 실패했습니다', 'error');
  }
}

// 오늘의 학습 기록 통계 로드
async function loadTodayStats() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const response = await fetch(
      `${CONFIG.API_URL}/study-records?startDate=${today.toISOString()}&endDate=${tomorrow.toISOString()}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    if (!response.ok) {
      throw new Error('Failed to load today stats');
    }

    const result = await response.json();
    const records = result.records;

    // 총 학습 시간 계산
    const totalMinutes = records.reduce((sum, record) => sum + record.duration, 0);
    const totalHours = Math.round((totalMinutes / 60) * 10) / 10;

    // 통계 표시
    document.getElementById('today-total-hours').textContent = `${totalHours}h`;
    document.getElementById('today-record-count').textContent = records.length;

  } catch (error) {
    console.error('Load today stats error:', error);
  }
}

// 최근 학습 기록 로드 (최근 5개)
async function loadRecentRecords() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/study-records?limit=5`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load recent records');
    }

    const result = await response.json();
    const records = result.records;

    displayRecords(records, 'recent-records');

  } catch (error) {
    console.error('Load recent records error:', error);
  }
}

// 전체 학습 기록 로드
async function loadAllRecords(subject = '') {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    let url = `${CONFIG.API_URL}/study-records?limit=20`;
    if (subject) {
      url += `&subject=${encodeURIComponent(subject)}`;
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load all records');
    }

    const result = await response.json();
    const records = result.records;

    displayRecords(records, 'all-records');

  } catch (error) {
    console.error('Load all records error:', error);
  }
}

// 학습 기록 표시
function displayRecords(records, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  if (records.length === 0) {
    container.innerHTML = '<div class="empty-state">학습 기록이 없습니다</div>';
    return;
  }

  records.forEach(record => {
    const recordItem = document.createElement('div');
    recordItem.className = 'record-list-item';

    const startTime = new Date(record.startTime);
    const endTime = new Date(record.endTime);
    const timeStr = `${startTime.toLocaleString('ko-KR', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })} - ${endTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`;

    // 디버깅: duration 값 확인
    console.log('Record duration (minutes):', record.duration, 'Subject:', record.subject);
    const durationHours = Math.round((record.duration / 60) * 10) / 10;

    const understandingStars = '★'.repeat(record.understanding || 0) + '☆'.repeat(5 - (record.understanding || 0));

    recordItem.innerHTML = `
      <div class="record-main">
        <div class="record-subject">${record.subject}</div>
        <div class="record-time">${timeStr}</div>
        ${record.content ? `<div class="text-secondary" style="font-size: 0.875rem; margin-top: 0.25rem;">${record.content}</div>` : ''}
        ${record.understanding ? `<div style="color: #ffc107; margin-top: 0.25rem;">${understandingStars}</div>` : ''}
      </div>
      <div class="record-duration">${durationHours}h</div>
      <div class="record-actions">
        <button class="btn btn-primary btn-small" onclick="editRecord('${record._id}')" style="margin-right: 0.5rem; background: #2196F3; color: white; border: 1px solid #2196F3; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer;">수정</button>
        <button class="btn btn-danger btn-small" onclick="deleteRecord('${record._id}')">삭제</button>
      </div>
    `;

    container.appendChild(recordItem);
  });
}

// 학습 기록 수정
window.editRecord = async (recordId) => {
  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    // 기록 상세 조회
    const response = await fetch(`${CONFIG.API_URL}/study-records?limit=100`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to load record');
    }

    const result = await response.json();
    const record = result.records.find(r => r._id === recordId);

    if (!record) {
      throw new Error('Record not found');
    }

    hideLoading();

    // 모달 열기
    openEditModal(record);

  } catch (error) {
    console.error('Load record error:', error);
    hideLoading();
    showToast('학습 기록을 불러오는데 실패했습니다', 'error');
  }
};

// 수정 모달 열기
function openEditModal(record) {
  const modal = document.getElementById('edit-record-modal');

  // 폼에 값 채우기
  document.getElementById('edit-record-id').value = record._id;
  document.getElementById('edit-subject').value = record.subject;

  // 시간 값 변환 (datetime-local 형식)
  const startTime = new Date(record.startTime);
  const endTime = new Date(record.endTime);

  startTime.setMinutes(startTime.getMinutes() - startTime.getTimezoneOffset());
  endTime.setMinutes(endTime.getMinutes() - endTime.getTimezoneOffset());

  document.getElementById('edit-start-time').value = startTime.toISOString().slice(0, 16);
  document.getElementById('edit-end-time').value = endTime.toISOString().slice(0, 16);

  document.getElementById('edit-content').value = record.content || '';
  document.getElementById('edit-understanding').value = record.understanding || 3;

  // 별점 표시
  updateEditStars(record.understanding || 3);

  modal.classList.add('active');
}

// 수정 모달 별점 업데이트
function updateEditStars(value) {
  const stars = document.querySelectorAll('#edit-understanding-stars .star');
  stars.forEach(star => {
    const starValue = parseInt(star.dataset.value);
    if (starValue <= value) {
      star.classList.add('active');
    } else {
      star.classList.remove('active');
    }
  });
}

// 수정 모달 닫기
function closeEditModal() {
  document.getElementById('edit-record-modal').classList.remove('active');
}

// 학습 기록 삭제
window.deleteRecord = async (recordId) => {
  if (!confirm('이 학습 기록을 삭제하시겠습니까?')) {
    return;
  }

  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/study-records/${recordId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error('Failed to delete record');
    }

    showToast('학습 기록이 삭제되었습니다', 'success');

    // 목록 새로고침
    await loadTodayStats();
    await loadRecentRecords();
    await loadAllRecords(filterSubjectSelect.value);

    hideLoading();

  } catch (error) {
    console.error('Delete record error:', error);
    hideLoading();
    showToast('학습 기록 삭제에 실패했습니다', 'error');
  }
};

// 폼 제출
recordForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  try {
    showLoading();

    const formData = new FormData(recordForm);

    const subject = formData.get('subject');
    const startTime = new Date(formData.get('startTime'));
    const endTime = new Date(formData.get('endTime'));
    const content = formData.get('content');

    // 시간 유효성 검증
    if (endTime <= startTime) {
      showToast('종료 시간은 시작 시간보다 늦어야 합니다', 'error');
      hideLoading();
      return;
    }

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/study-records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        planId: activePlanId,
        subject,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        content,
        understanding: understandingValue
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '학습 기록 저장에 실패했습니다');
    }

    showToast('학습 기록이 저장되었습니다!', 'success');

    // 폼 초기화
    recordForm.reset();
    understandingValue = 3;
    document.getElementById('understanding').value = 3;
    document.querySelectorAll('.star').forEach((star, index) => {
      if (index < 3) {
        star.classList.add('active');
      } else {
        star.classList.remove('active');
      }
    });

    // 목록 새로고침
    await loadTodayStats();
    await loadRecentRecords();
    await loadAllRecords(filterSubjectSelect.value);

    hideLoading();

  } catch (error) {
    console.error('Create record error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
});

// 과목 필터 변경
filterSubjectSelect.addEventListener('change', () => {
  loadAllRecords(filterSubjectSelect.value);
});

// 수정 폼 제출
async function submitEditRecord(e) {
  e.preventDefault();

  try {
    showLoading();

    const recordId = document.getElementById('edit-record-id').value;
    const subject = document.getElementById('edit-subject').value;
    const startTime = new Date(document.getElementById('edit-start-time').value);
    const endTime = new Date(document.getElementById('edit-end-time').value);
    const content = document.getElementById('edit-content').value;
    const understanding = parseInt(document.getElementById('edit-understanding').value);

    // 시간 유효성 검증
    if (endTime <= startTime) {
      showToast('종료 시간은 시작 시간보다 늦어야 합니다', 'error');
      hideLoading();
      return;
    }

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/study-records/${recordId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        subject,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        content,
        understanding
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '학습 기록 수정에 실패했습니다');
    }

    showToast('학습 기록이 수정되었습니다!', 'success');

    closeEditModal();

    // 목록 새로고침
    await loadTodayStats();
    await loadRecentRecords();
    await loadAllRecords(filterSubjectSelect.value);

    hideLoading();

  } catch (error) {
    console.error('Update record error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
}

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

  // 프로필 버튼 클릭 이벤트
  const profileBtn = document.getElementById('profileBtn');
  if (profileBtn) {
    profileBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('로그아웃 하시겠습니까?')) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_DATA);
        window.location.href = 'login.html';
      }
    });
  }

  setupUnderstandingStars();
  await loadSubjects();
  await loadTodayStats();
  await loadRecentRecords();
  await loadAllRecords();

  // 현재 시간으로 시작 시간 설정
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  document.getElementById('start-time').value = now.toISOString().slice(0, 16);

  // 종료 시간 기본값: 1시간 후
  const oneHourLater = new Date(now);
  oneHourLater.setHours(oneHourLater.getHours() + 1);
  document.getElementById('end-time').value = oneHourLater.toISOString().slice(0, 16);

  // 수정 모달 이벤트 리스너
  const editForm = document.getElementById('edit-record-form');
  if (editForm) {
    editForm.addEventListener('submit', submitEditRecord);
  }

  const closeEditBtn = document.getElementById('close-edit-modal');
  if (closeEditBtn) {
    closeEditBtn.addEventListener('click', closeEditModal);
  }

  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  if (cancelEditBtn) {
    cancelEditBtn.addEventListener('click', closeEditModal);
  }

  // 수정 모달 별점 클릭
  const editStars = document.querySelectorAll('#edit-understanding-stars .star');
  editStars.forEach(star => {
    star.addEventListener('click', () => {
      const value = parseInt(star.dataset.value);
      document.getElementById('edit-understanding').value = value;
      updateEditStars(value);
    });
  });
});

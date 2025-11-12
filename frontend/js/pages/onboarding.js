import CONFIG from '../config.js';

let currentStep = 1;
const totalSteps = 4;

// DOM 요소
const form = document.getElementById('onboarding-form');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
const toastContainer = document.getElementById('toast-container');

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

// 스텝 표시/숨김
function showStep(step) {
  // 모든 스텝 숨기기
  document.querySelectorAll('.step-content').forEach(content => {
    content.classList.remove('active');
  });

  document.querySelectorAll('.progress-step').forEach(progressStep => {
    progressStep.classList.remove('active');
    const stepNum = parseInt(progressStep.dataset.step);
    if (stepNum < step) {
      progressStep.classList.add('completed');
    } else {
      progressStep.classList.remove('completed');
    }
  });

  // 현재 스텝 표시
  document.querySelector(`.step-content[data-step="${step}"]`).classList.add('active');
  document.querySelector(`.progress-step[data-step="${step}"]`).classList.add('active');

  // 버튼 표시/숨김
  prevBtn.style.display = step > 1 ? 'inline-block' : 'none';
  nextBtn.style.display = step < 3 ? 'inline-block' : 'none';
  submitBtn.style.display = step === 3 ? 'block' : 'none';

  currentStep = step;
}

// 이전 버튼
prevBtn.addEventListener('click', () => {
  if (currentStep > 1) {
    showStep(currentStep - 1);
  }
});

// 다음 버튼
nextBtn.addEventListener('click', () => {
  if (validateCurrentStep()) {
    if (currentStep < totalSteps) {
      showStep(currentStep + 1);
    }
  }
});

// 현재 스텝 유효성 검증
function validateCurrentStep() {
  if (currentStep === 1) {
    const examType = document.getElementById('exam-type').value;
    const target = document.getElementById('target').value.trim();

    if (!examType) {
      showToast('시험 유형을 선택해주세요', 'error');
      return false;
    }

    if (!target) {
      showToast('목표를 입력해주세요', 'error');
      return false;
    }
  }

  return true;
}

// 과목 추가 버튼
document.getElementById('add-subject-btn').addEventListener('click', () => {
  const container = document.getElementById('subjects-container');
  const newSubject = document.createElement('div');
  newSubject.className = 'subject-input-group';
  newSubject.innerHTML = `
    <input type="text" class="form-input" placeholder="과목명" name="subjectName[]">
    <input type="number" class="form-input" placeholder="점수 (0-100)" name="subjectScore[]" min="0" max="100">
    <button type="button" class="btn btn-danger btn-small remove-subject">-</button>
  `;
  container.appendChild(newSubject);

  // 삭제 버튼 이벤트
  newSubject.querySelector('.remove-subject').addEventListener('click', () => {
    newSubject.remove();
  });
});

// 폼 제출
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Step 4로 이동 (AI 생성 중)
  showStep(4);

  try {
    // 폼 데이터 수집
    const formData = new FormData(form);

    // 목표 정보
    const goal = {
      examType: formData.get('examType'),
      target: formData.get('target'),
      targetDate: formData.get('targetDate') || null
    };

    // 현재 수준 (과목별 점수)
    const subjectNames = formData.getAll('subjectName[]');
    const subjectScores = formData.getAll('subjectScore[]');
    const subjects = [];

    subjectNames.forEach((name, index) => {
      if (name.trim() && subjectScores[index]) {
        subjects.push({
          name: name.trim(),
          score: parseInt(subjectScores[index])
        });
      }
    });

    const currentLevel = subjects.length > 0 ? { subjects } : null;

    // 학습 환경
    const availableHours = parseInt(formData.get('availableHours'));
    const learningStyle = formData.get('learningStyle');

    // 유효성 검증
    if (availableHours < 1 || availableHours > 24) {
      showToast('하루 공부 가능 시간은 1~24시간 사이여야 합니다', 'error');
      showStep(3);
      return;
    }

    // API 요청 데이터
    const requestData = {
      goal,
      currentLevel,
      availableHours,
      learningStyle
    };

    // 토큰 확인
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
    if (!token) {
      showToast('로그인이 필요합니다', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
      return;
    }

    // AI 학습 계획 생성 API 호출
    const response = await fetch(`${CONFIG.API_URL}/study-plans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(requestData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '학습 계획 생성에 실패했습니다');
    }

    // 성공
    showToast('학습 계획이 생성되었습니다!', 'success');

    // 학습 계획 저장 (나중에 사용)
    localStorage.setItem('currentStudyPlan', JSON.stringify(result.plan));

    // 1.5초 후 대시보드로 이동
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1500);

  } catch (error) {
    console.error('Create study plan error:', error);
    showToast(error.message, 'error');
    showStep(3); // 다시 Step 3로 돌아가기
  }
});

// 페이지 로드 시 인증 확인
window.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  if (!token) {
    showToast('로그인이 필요합니다', 'error');
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1000);
  }
});

import CONFIG from '../config.js';

const toastContainer = document.getElementById('toast-container');
const loadingOverlay = document.getElementById('loading-overlay');
const chatMessages = document.getElementById('chat-messages');
const questionInput = document.getElementById('question-input');
const askBtn = document.getElementById('ask-btn');
const motivationCard = document.getElementById('motivation-card');
const motivationBtn = document.getElementById('motivation-btn');
const dailyTip = document.getElementById('tip-text');
const strategySubjectSelect = document.getElementById('strategy-subject');
const strategyBtn = document.getElementById('strategy-btn');
const analyzeBtn = document.getElementById('analyze-btn');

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

// 채팅 메시지 추가
function addMessage(content, type = 'ai') {
  const message = document.createElement('div');
  message.className = `message ${type}`;

  if (type === 'ai' && content.message) {
    // AI 답변 객체 형식
    let html = `<div class="message-content">${content.message}</div>`;

    if (content.actionItems && content.actionItems.length > 0) {
      html += '<ul class="action-items">';
      content.actionItems.forEach(item => {
        html += `<li>${item}</li>`;
      });
      html += '</ul>';
    }

    if (content.additionalTips) {
      html += `<div style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.8;">💡 ${content.additionalTips}</div>`;
    }

    message.innerHTML = html;
  } else {
    // 단순 텍스트
    message.innerHTML = `<div class="message-content">${content}</div>`;
  }

  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// AI에게 질문하기
async function askQuestion() {
  const question = questionInput.value.trim();

  if (!question) {
    showToast('질문을 입력해주세요', 'error');
    return;
  }

  if (question.length < 3) {
    showToast('질문이 너무 짧습니다', 'error');
    return;
  }

  try {
    // 사용자 메시지 표시
    addMessage(question, 'user');
    questionInput.value = '';

    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/ai-coaching/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ question })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'AI 답변을 받는데 실패했습니다');
    }

    // AI 답변 표시
    addMessage(result.answer, 'ai');

    hideLoading();

  } catch (error) {
    console.error('Ask question error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
}

// 동기부여 메시지 받기
async function getMotivation() {
  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/ai-coaching/motivation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '동기부여 메시지를 받는데 실패했습니다');
    }

    // 동기부여 메시지 표시
    motivationCard.innerHTML = `
      <div class="motivation-text">${result.message}</div>
      <button id="motivation-btn-reload" class="btn btn-secondary">다시 받기</button>
    `;

    // 이벤트 리스너 재등록
    document.getElementById('motivation-btn-reload').addEventListener('click', getMotivation);

    hideLoading();

  } catch (error) {
    console.error('Get motivation error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
}

// 오늘의 팁 로드
async function loadDailyTip() {
  try {
    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/ai-coaching/daily-tip`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '팁을 불러오는데 실패했습니다');
    }

    dailyTip.textContent = result.tip;

  } catch (error) {
    console.error('Load daily tip error:', error);
    dailyTip.textContent = '오늘의 팁을 불러오는데 실패했습니다.';
  }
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
      strategySubjectSelect.appendChild(option);
    });

  } catch (error) {
    console.error('Load subjects error:', error);
  }
}

// 학습 전략 받기
async function getStrategy() {
  const subject = strategySubjectSelect.value;

  if (!subject) {
    showToast('과목을 선택해주세요', 'error');
    return;
  }

  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/ai-coaching/strategy`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ subject })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || '학습 전략을 받는데 실패했습니다');
    }

    const strategy = result.strategy;

    // 추천 사항 표시
    const recommendationsEl = document.getElementById('recommendations');
    recommendationsEl.innerHTML = '';
    strategy.recommendations.forEach(rec => {
      const li = document.createElement('li');
      li.className = 'strategy-item';
      li.textContent = rec;
      recommendationsEl.appendChild(li);
    });

    // 주간 계획 표시
    document.getElementById('weekly-plan').textContent = strategy.weeklyPlan;

    // 학습 자료 표시
    document.getElementById('resources').textContent = strategy.resources;

    // 결과 표시
    document.getElementById('strategy-result').classList.remove('hidden');

    hideLoading();

  } catch (error) {
    console.error('Get strategy error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
}

// 진도 분석
async function analyzeProgress() {
  try {
    showLoading();

    const token = localStorage.getItem(CONFIG.STORAGE_KEYS.AUTH_TOKEN);

    const response = await fetch(`${CONFIG.API_URL}/ai-coaching/analyze-progress`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      if (response.status === 404) {
        showToast('활성 학습 계획이 없습니다', 'error');
        hideLoading();
        return;
      }
      throw new Error(result.message || '진도 분석에 실패했습니다');
    }

    const analysis = result.analysis;

    // 종합 평가 표시
    document.getElementById('analysis-summary').textContent = analysis.summary;

    // 잘하고 있는 점 표시
    const strengthsEl = document.getElementById('analysis-strengths');
    strengthsEl.innerHTML = '';
    analysis.strengths.forEach(strength => {
      const li = document.createElement('li');
      li.textContent = strength;
      strengthsEl.appendChild(li);
    });

    // 개선이 필요한 점 표시
    const improvementsEl = document.getElementById('analysis-improvements');
    improvementsEl.innerHTML = '';
    analysis.improvements.forEach(improvement => {
      const li = document.createElement('li');
      li.textContent = improvement;
      improvementsEl.appendChild(li);
    });

    // 다음 단계 표시
    const nextStepsEl = document.getElementById('analysis-next-steps');
    nextStepsEl.innerHTML = '';
    analysis.nextSteps.forEach(step => {
      const li = document.createElement('li');
      li.textContent = step;
      nextStepsEl.appendChild(li);
    });

    // 결과 표시
    document.getElementById('analysis-result').classList.remove('hidden');

    hideLoading();

  } catch (error) {
    console.error('Analyze progress error:', error);
    hideLoading();
    showToast(error.message, 'error');
  }
}

// 이벤트 리스너
askBtn.addEventListener('click', askQuestion);
questionInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    askQuestion();
  }
});

motivationBtn.addEventListener('click', getMotivation);
strategyBtn.addEventListener('click', getStrategy);
analyzeBtn.addEventListener('click', analyzeProgress);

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

  await loadDailyTip();
  await loadSubjects();
});

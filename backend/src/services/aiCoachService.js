const { GoogleGenerativeAI } = require('@google/generative-ai');

// Gemini API 초기화
let genAI = null;

const initializeGemini = () => {
  if (!process.env.GEMINI_API_KEY) {
    console.warn('GEMINI_API_KEY is not set. AI features will be disabled.');
    return null;
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  return genAI;
};

/**
 * Gemini 모델 설정
 */
const getModelConfig = () => {
  return {
    model: 'gemini-1.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
      topP: 0.9,
      topK: 40,
      maxOutputTokens: 2048
    }
  };
};

/**
 * AI 기반 학습 계획 생성
 * @param {Object} userGoal - 사용자 목표
 * @param {Object} currentLevel - 현재 실력
 * @param {Number} availableHours - 하루 공부 가능 시간
 * @param {String} learningStyle - 학습 스타일
 * @returns {Object} - AI 생성 학습 계획
 */
const generateStudyPlan = async (userGoal, currentLevel, availableHours, learningStyle = '자유형') => {
  const ai = initializeGemini();

  // API 키가 없을 경우 기본 계획 반환
  if (!ai) {
    return generateDefaultPlan(userGoal, availableHours);
  }

  try {
    const model = ai.getGenerativeModel(getModelConfig());

    // 현재 수준 문자열 생성
    const currentLevelStr = currentLevel?.subjects?.length
      ? currentLevel.subjects.map(s => `${s.name}: ${s.score}점`).join(', ')
      : '정보 없음';

    // 목표 시험일까지 남은 일수 계산
    const targetDate = userGoal.targetDate ? new Date(userGoal.targetDate) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
    const daysUntilExam = Math.ceil((targetDate - new Date()) / (1000 * 60 * 60 * 24));
    const weeksUntilExam = Math.ceil(daysUntilExam / 7);

    const prompt = `
당신은 대치동 독학재수학원에서 10년간 재수생을 관리한 전문 학습 설계사입니다.

학생 정보:
- 목표: ${userGoal.examType} ${userGoal.target}
- 현재 수준: ${currentLevelStr}
- 하루 공부 가능 시간: ${availableHours}시간
- 학습 스타일: ${learningStyle}
- D-Day: ${daysUntilExam}일 (약 ${weeksUntilExam}주)

요구사항:
1. 과목별 일일 학습 시간 배분 (총 ${availableHours}시간)
2. 주차별 마일스톤 (D-Day까지 주 단위 목표, 최대 12주)
3. 취약 과목 집중 전략
4. 실전 모의고사 일정 (주 1회 권장)

응답 형식 (JSON):
{
  "dailySchedule": {
    "subjects": [
      {
        "name": "과목명",
        "hours": 소수점 가능한 시간(예: 2.5),
        "priority": 1에서 5 사이 숫자,
        "weeklyGoal": "구체적인 주간 목표",
        "studyMethod": "추천 학습법"
      }
    ]
  },
  "weeklyMilestones": [
    {
      "week": 1,
      "goal": "1주차 목표",
      "checkpoints": ["체크포인트1", "체크포인트2"]
    }
  ],
  "weakSubjectStrategy": "취약 과목 극복 전략 (200자)",
  "mockExamSchedule": ["YYYY-MM-DD 형식 날짜 배열", "총 ${Math.min(weeksUntilExam, 12)}개"]
}

중요:
- 비현실적인 계획은 금물 (실제 달성 가능한 목표)
- 휴식 시간 고려 (주 1-2일 여유)
- 슬럼프 대비 완충 기간 포함
- 총 학습 시간은 ${availableHours}시간을 초과하지 않아야 함
`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // JSON 파싱
    const aiPlan = JSON.parse(text);

    // 기본 검증
    if (!aiPlan.dailySchedule || !aiPlan.dailySchedule.subjects || aiPlan.dailySchedule.subjects.length === 0) {
      throw new Error('Invalid AI response: missing dailySchedule');
    }

    return aiPlan;
  } catch (error) {
    console.error('Gemini API Error:', error);

    // AI 실패 시 기본 계획 반환
    return generateDefaultPlan(userGoal, availableHours);
  }
};

/**
 * AI 실패 시 기본 학습 계획 생성
 */
const generateDefaultPlan = (userGoal, availableHours) => {
  const subjects = [];

  if (userGoal.examType === '수능') {
    subjects.push(
      { name: '국어', hours: availableHours * 0.25, priority: 2, weeklyGoal: '기본 개념 학습', studyMethod: '교과서 정독 및 기출문제' },
      { name: '수학', hours: availableHours * 0.35, priority: 1, weeklyGoal: '개념 이해 및 문제 풀이', studyMethod: '개념서 + 문제집' },
      { name: '영어', hours: availableHours * 0.25, priority: 2, weeklyGoal: '독해 및 어휘', studyMethod: '매일 지문 2개 + 단어 50개' },
      { name: '탐구', hours: availableHours * 0.15, priority: 3, weeklyGoal: '개념 정리', studyMethod: '개념서 1회독' }
    );
  } else if (userGoal.examType === '공무원') {
    subjects.push(
      { name: '국어', hours: availableHours * 0.25, priority: 2, weeklyGoal: '문법 및 독해', studyMethod: '기출문제 분석' },
      { name: '영어', hours: availableHours * 0.25, priority: 2, weeklyGoal: '문법 및 독해', studyMethod: '매일 지문 3개' },
      { name: '한국사', hours: availableHours * 0.25, priority: 2, weeklyGoal: '시대별 정리', studyMethod: '연표 정리 + 기출문제' },
      { name: '행정법', hours: availableHours * 0.25, priority: 1, weeklyGoal: '조문 암기', studyMethod: '조문 정리 + 판례' }
    );
  } else {
    // 기타 시험
    subjects.push(
      { name: '핵심과목1', hours: availableHours * 0.4, priority: 1, weeklyGoal: '기본 개념 학습', studyMethod: '교재 정독' },
      { name: '핵심과목2', hours: availableHours * 0.3, priority: 2, weeklyGoal: '문제 풀이', studyMethod: '기출문제' },
      { name: '선택과목', hours: availableHours * 0.3, priority: 3, weeklyGoal: '보충 학습', studyMethod: '약점 보완' }
    );
  }

  const weeklyMilestones = [];
  for (let week = 1; week <= 8; week++) {
    weeklyMilestones.push({
      week,
      goal: `${week}주차: 기본 개념 학습 및 문제 풀이`,
      checkpoints: [`${week}주차 학습 완료`, '주간 복습']
    });
  }

  return {
    dailySchedule: { subjects },
    weeklyMilestones,
    weakSubjectStrategy: '취약 과목에 매일 30분 이상 추가 투자하고, 주 1회 집중 복습 시간을 가지세요.',
    mockExamSchedule: []
  };
};

/**
 * AI 질문 답변
 * @param {String} question - 사용자 질문
 * @param {Object} userContext - 사용자 컨텍스트 (학습 계획, 기록 등)
 * @returns {Object} - AI 답변
 */
const answerQuestion = async (question, userContext) => {
  try {
    const { studyPlan, recentRecords, progress } = userContext;

    // 컨텍스트 정보 구성
    let contextStr = '';
    if (studyPlan) {
      contextStr += `학습 목표: ${studyPlan.goal.examType} ${studyPlan.goal.target}\n`;
      contextStr += `하루 공부 시간: ${studyPlan.availableHours}시간\n`;
    }
    if (progress) {
      contextStr += `현재 진도율: ${progress.completionRate}%\n`;
    }
    if (recentRecords && recentRecords.length > 0) {
      contextStr += `최근 학습: ${recentRecords.map(r => `${r.subject} ${r.duration}분`).join(', ')}\n`;
    }

    const prompt = `
당신은 10년 경력의 전문 학습 코치입니다.
학생의 질문에 대해 구체적이고 실용적인 조언을 제공하세요.

학생 정보:
${contextStr}

학생 질문: ${question}

다음 형식으로 JSON 응답하세요:
{
  "message": "친절하고 구체적인 답변 (2-3문장)",
  "actionItems": ["실천 가능한 조언 1", "실천 가능한 조언 2"],
  "additionalTips": "추가 팁 (선택사항)"
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // JSON 파싱
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const aiResponse = JSON.parse(jsonMatch[0]);
      return aiResponse;
    }

    // 파싱 실패 시 기본 응답
    return {
      message: text.trim(),
      actionItems: [],
      additionalTips: ''
    };

  } catch (error) {
    console.error('Answer question error:', error);

    // 기본 응답
    return {
      message: '좋은 질문이네요! 꾸준히 공부하고, 이해가 안 되는 부분은 반복 학습하세요. 매일 조금씩 진전하는 것이 중요합니다.',
      actionItems: [
        '매일 같은 시간에 공부하는 습관 만들기',
        '어려운 내용은 여러 번 반복해서 복습하기',
        '이해한 내용을 다른 사람에게 설명해보기'
      ],
      additionalTips: '작은 목표를 세우고 달성하면서 성취감을 느껴보세요.'
    };
  }
};

/**
 * 동기부여 메시지 생성
 * @param {Object} userContext - 사용자 컨텍스트
 * @returns {String} - 동기부여 메시지
 */
const generateMotivation = async (userContext) => {
  try {
    const { studyPlan, progress, recentRecords } = userContext;

    let contextStr = '';
    if (studyPlan) {
      contextStr += `목표: ${studyPlan.goal.target}\n`;
    }
    if (progress) {
      contextStr += `진도율: ${progress.completionRate}%\n`;
      contextStr += `학습 시간: ${progress.totalStudiedHours}/${progress.totalPlannedHours}시간\n`;
    }

    const prompt = `
당신은 학생들에게 힘을 주는 동기부여 코치입니다.
학생의 현재 상황을 보고 긍정적이고 힘이 나는 메시지를 작성하세요.

학생 정보:
${contextStr}

2-3문장으로 학생에게 힘이 되는 메시지를 작성하세요.
진정성 있고, 구체적이며, 실천 가능한 조언을 포함하세요.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const message = response.text().trim();

    return message;

  } catch (error) {
    console.error('Generate motivation error:', error);

    const messages = [
      '오늘도 한 걸음 더 나아가고 있습니다! 작은 진전이 모여 큰 성공을 만듭니다. 파이팅!',
      '공부는 마라톤입니다. 지금의 노력이 미래의 당신을 만듭니다. 꾸준히 가면 됩니다!',
      '어제보다 나은 오늘을 만들고 있네요! 이 속도로 계속 가면 목표 달성은 시간문제입니다.',
      '힘들 때일수록 목표를 떠올리세요. 당신은 할 수 있습니다!'
    ];

    return messages[Math.floor(Math.random() * messages.length)];
  }
};

/**
 * 학습 전략 제안
 * @param {String} subject - 과목
 * @param {Object} userContext - 사용자 컨텍스트
 * @returns {Object} - 학습 전략
 */
const generateStrategy = async (subject, userContext) => {
  try {
    const { studyPlan, recentRecords } = userContext;

    let contextStr = `과목: ${subject}\n`;
    if (studyPlan) {
      const subjectInfo = studyPlan.dailySchedule?.subjects?.find(s => s.name === subject);
      if (subjectInfo) {
        contextStr += `목표 학습 시간: ${subjectInfo.hours}시간/일\n`;
        contextStr += `주간 목표: ${subjectInfo.weeklyGoal || '없음'}\n`;
      }
    }

    const subjectRecords = recentRecords?.filter(r => r.subject === subject) || [];
    if (subjectRecords.length > 0) {
      const avgUnderstanding = subjectRecords.reduce((sum, r) => sum + (r.understanding || 3), 0) / subjectRecords.length;
      contextStr += `평균 이해도: ${avgUnderstanding.toFixed(1)}/5\n`;
    }

    const prompt = `
당신은 ${subject} 과목 전문 학습 코치입니다.
학생의 상황에 맞는 구체적인 학습 전략을 제안하세요.

학생 정보:
${contextStr}

다음 형식으로 JSON 응답하세요:
{
  "recommendations": [
    "구체적인 학습 방법 1",
    "구체적인 학습 방법 2",
    "구체적인 학습 방법 3"
  ],
  "weeklyPlan": "이번 주 학습 계획 제안",
  "resources": "추천 학습 자료나 방법"
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // JSON 파싱
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const strategy = JSON.parse(jsonMatch[0]);
      return {
        subject,
        ...strategy
      };
    }

    throw new Error('Failed to parse strategy');

  } catch (error) {
    console.error('Generate strategy error:', error);

    // 기본 전략
    return {
      subject,
      recommendations: [
        '매일 정해진 시간에 꾸준히 학습하세요',
        '이해가 안 되는 부분은 표시해두고 반복 학습하세요',
        '학습한 내용을 자신의 언어로 정리해보세요'
      ],
      weeklyPlan: '이번 주는 기본 개념을 확실히 다지는 데 집중하세요. 매일 30분씩 복습 시간을 가지세요.',
      resources: '교과서와 기본 문제집을 중심으로 학습하고, 이해가 안 되는 부분은 인터넷 강의를 활용하세요.'
    };
  }
};

/**
 * 진도 분석
 * @param {Object} progress - 진도 데이터
 * @param {Array} recentRecords - 최근 학습 기록
 * @returns {Object} - 진도 분석 결과
 */
const analyzeProgress = async (progress, recentRecords) => {
  try {
    const contextStr = `
진도율: ${progress.completionRate}%
총 학습 시간: ${progress.totalStudiedHours}/${progress.totalPlannedHours}시간
경과 일수: ${progress.daysElapsed}일

과목별 진도:
${progress.subjectProgress?.map(s =>
  `- ${s.subject}: ${s.studiedHours}/${s.plannedHours}시간 (${s.completionRate}%)`
).join('\n')}

최근 학습 기록 (${recentRecords.length}개):
${recentRecords.slice(0, 5).map(r =>
  `- ${r.subject}: ${r.duration}분, 이해도 ${r.understanding || 'N/A'}/5`
).join('\n')}
`;

    const prompt = `
당신은 학습 분석 전문가입니다.
학생의 학습 데이터를 분석하고 피드백을 제공하세요.

학습 데이터:
${contextStr}

다음 형식으로 JSON 응답하세요:
{
  "summary": "전체적인 학습 상황 요약 (2-3문장)",
  "strengths": ["잘하고 있는 점 1", "잘하고 있는 점 2"],
  "improvements": ["개선이 필요한 점 1", "개선이 필요한 점 2"],
  "nextSteps": ["다음 주에 집중할 사항 1", "다음 주에 집중할 사항 2"]
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // JSON 파싱
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const analysis = JSON.parse(jsonMatch[0]);
      return analysis;
    }

    throw new Error('Failed to parse analysis');

  } catch (error) {
    console.error('Analyze progress error:', error);

    // 기본 분석
    const completionRate = progress.completionRate || 0;

    return {
      summary: `현재 진도율은 ${completionRate}%입니다. ${
        completionRate >= 80 ? '목표대로 잘 진행하고 있습니다!' :
        completionRate >= 50 ? '조금 더 집중하면 목표 달성 가능합니다.' :
        '학습 시간을 늘리거나 학습 전략을 재점검해보세요.'
      }`,
      strengths: [
        '꾸준히 학습 기록을 남기고 있습니다',
        '목표를 향해 나아가고 있습니다'
      ],
      improvements: [
        completionRate < 80 ? '계획한 학습 시간을 채우도록 노력하세요' : '현재 페이스를 유지하세요',
        '이해도가 낮은 과목에 더 집중하세요'
      ],
      nextSteps: [
        '매일 같은 시간에 공부하는 루틴 만들기',
        '취약 과목 집중 학습 시간 확보하기'
      ]
    };
  }
};

/**
 * 오늘의 학습 팁
 * @param {Object} userContext - 사용자 컨텍스트
 * @returns {String} - 학습 팁
 */
const getDailyTip = async (userContext) => {
  try {
    const prompt = `
당신은 학습 전문가입니다.
오늘의 학습 팁을 1-2문장으로 간결하게 작성하세요.
실용적이고 바로 적용 가능한 팁이어야 합니다.
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const tip = response.text().trim();

    return tip;

  } catch (error) {
    console.error('Get daily tip error:', error);

    const tips = [
      '25분 집중 학습 후 5분 휴식하는 뽀모도로 기법을 활용해보세요!',
      '새로운 내용을 배울 때는 손으로 직접 정리하면 기억에 오래 남습니다.',
      '아침에 가장 어려운 과목부터 공부하면 효율이 높아집니다.',
      '학습한 내용을 다른 사람에게 설명할 수 있다면 완벽하게 이해한 것입니다.',
      '잠들기 전 오늘 배운 내용을 5분만 복습하면 장기 기억으로 전환됩니다.',
      '집중이 안 될 때는 5분만 시작해보세요. 시작이 반입니다!',
      '매일 같은 시간, 같은 장소에서 공부하면 습관이 됩니다.'
    ];

    return tips[Math.floor(Math.random() * tips.length)];
  }
};

module.exports = {
  generateStudyPlan,
  answerQuestion,
  generateMotivation,
  generateStrategy,
  analyzeProgress,
  getDailyTip
};

# Research Document: StudyBuddy AI - AI 기반 맞춤형 독학 코칭 플랫폼

**Feature**: `001-studybuddy-core`  
**Date**: 2025-11-05  
**Purpose**: Phase 0 기술 조사 및 의사결정 문서

---

## Overview

이 문서는 StudyBuddy AI 프로젝트의 핵심 기술 선택을 위한 조사 결과를 정리합니다. 각 항목은 "Decision → Rationale → Alternatives" 형식으로 작성되었으며, YOONA님의 Vibe Coding 스타일과 기존 프로젝트 경험을 반영하였습니다.

---

## 1. AI 학습 계획 생성 - Gemini API vs. 규칙 기반 알고리즘

### Decision
Google Gemini 1.5 Flash API를 사용하여 사용자의 목표, 현재 실력, 학습 스타일을 분석하고 맞춤형 학습 커리큘럼을 생성한다. 단, 핵심 로직은 규칙 기반으로 보완하는 **하이브리드 방식**을 채택한다.

### Rationale
- **한국어 성능**: 한국 교육 시스템(수능, 공무원 시험)에 대한 이해도가 높음
- **유연한 커리큘럼**: 사용자별 변수(취약 과목, 공부 가능 시간)에 따라 동적으로 계획 생성
- **프롬프트 엔지니어링**: 교육 전문가의 노하우를 프롬프트에 반영 가능
- **비용 효율**: Flash 모델은 Pro 대비 저렴 (무료 티어 활용 가능)
- **하이브리드 접근**: AI가 전체 구조를 제안하고, 규칙 기반 로직이 과목별 시간 배분 최적화

### Implementation Pattern
```javascript
// backend/src/services/studyPlannerService.js

async function generatePlan(userGoal, currentLevel, availableHours, learningStyle) {
  // 1단계: 규칙 기반으로 기본 구조 생성
  const baseStructure = calculateBaseStructure(userGoal, availableHours);
  
  // 2단계: Gemini API로 상세 커리큘럼 생성
  const prompt = `
당신은 10년 경력의 입시/공시 학습 설계 전문가입니다.

학생 정보:
- 목표: ${userGoal.exam} ${userGoal.target}
- 현재 수준: ${JSON.stringify(currentLevel)}
- 하루 공부 가능 시간: ${availableHours}시간
- 학습 스타일: ${learningStyle}

기본 구조:
${JSON.stringify(baseStructure)}

위 정보를 바탕으로 다음 JSON 형식으로 학습 계획을 작성하세요:
{
  "dailySchedule": {
    "subjects": [
      {
        "name": "과목명",
        "hours": 시간(소수점),
        "priority": 1-5,
        "weeklyGoal": "주간 목표"
      }
    ]
  },
  "weeklyMilestones": ["주차별 마일스톤 배열"],
  "studyTips": ["학습 팁 3-5개"]
}
`;

  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json"
    }
  });

  const result = await model.generateContent(prompt);
  const aiPlan = JSON.parse(result.response.text());
  
  // 3단계: 규칙 기반 검증 및 조정
  return validateAndAdjust(aiPlan, baseStructure);
}
```

### Alternatives Considered
- **순수 규칙 기반 알고리즘**: 개발 시간 단축, 예측 가능하지만 유연성 부족
- **ChatGPT API**: 한국 교육 컨텍스트 이해도는 비슷하나 비용이 더 높음
- **Claude API**: 긴 컨텍스트 처리는 우수하나 Gemini보다 비용 상승
- **파인튜닝 모델**: 초기 데이터 부족, 개발 복잡도 증가

---

## 2. 데이터베이스 선택 - MongoDB vs. PostgreSQL

### Decision
**MongoDB**를 사용하여 학습 데이터를 저장한다.

### Rationale
- **스키마 유연성**: 학습 기록 구조가 다양함 (과목별, 시험별 차이)
- **빠른 MVP 개발**: Mongoose ODM으로 빠르게 프로토타입 구축 가능
- **시계열 데이터**: 일별 학습 기록을 시간순으로 조회하기 적합
- **JSON 저장**: AI 응답, 분석 결과를 그대로 저장 가능
- **무료 호스팅**: MongoDB Atlas 무료 티어 (512MB)로 초기 테스트 가능
- **YOONA님의 기존 경험**: GrandHelper AI 프로젝트에서 Vercel KV 사용 경험 → MongoDB로 확장 용이

### Data Structure Pattern
```javascript
// User 컬렉션
{
  _id: ObjectId,
  email: String,
  password_hash: String,
  name: String,
  phone: String,
  goal: {
    examType: '수능' | '공무원' | '자격증',
    targetScore: String,
    targetDate: Date
  },
  createdAt: Date
}

// StudyPlan 컬렉션
{
  _id: ObjectId,
  userId: ObjectId,
  targetExamDate: Date,
  subjects: [
    {
      name: String,
      dailyHours: Number,
      weeklyGoal: String,
      priority: Number
    }
  ],
  weeklyMilestones: [String],
  createdAt: Date,
  updatedAt: Date
}

// StudyRecord 컬렉션 (시계열 데이터)
{
  _id: ObjectId,
  userId: ObjectId,
  planId: ObjectId,
  subject: String,
  startTime: Date,
  endTime: Date,
  duration: Number, // 분 단위
  content: String,
  understanding: Number, // 1-5
  memo: String,
  createdAt: Date
}

// AICoaching 컬렉션
{
  _id: ObjectId,
  userId: ObjectId,
  message: String,
  response: String,
  coachingType: '동기부여' | '학습법' | '슬럼프',
  context: Object, // 학습 패턴 데이터
  createdAt: Date
}
```

### Index Strategy
```javascript
// 자주 조회되는 쿼리 최적화
db.studyRecords.createIndex({ userId: 1, startTime: -1 });
db.studyRecords.createIndex({ userId: 1, subject: 1, startTime: -1 });
db.aiCoaching.createIndex({ userId: 1, createdAt: -1 });
db.ranking.createIndex({ communityId: 1, weekNumber: 1, totalHours: -1 });
```

### Alternatives Considered
- **PostgreSQL**: 복잡한 관계형 쿼리 가능, 하지만 학습 데이터는 관계가 단순함
- **Vercel KV (Redis)**: 빠르지만 영구 저장에는 부적합, 캐시 용도로만 활용
- **Supabase (PostgreSQL)**: 실시간 기능 우수, 하지만 NoSQL 유연성 부족

---

## 3. 실시간 집중도 모니터링 - 브라우저 포커스 추적 vs. 사용자 체크인

### Decision
**하이브리드 방식**: Page Visibility API로 브라우저 포커스를 추적하고, 주기적인 사용자 체크인으로 실제 학습 여부를 확인한다.

### Rationale
- **자동 추적**: Page Visibility API로 탭 전환, 백그라운드 이동 감지
- **정확도 향상**: 30분마다 "지금도 공부 중이신가요?" 체크인으로 실제 학습 시간 검증
- **배터리 효율**: 백그라운드 타이머만 실행, 무거운 처리 없음
- **PWA 지원**: Service Worker로 백그라운드 알림 전송 가능

### Implementation Pattern
```javascript
// frontend/js/pages/focusTimer.js

let focusStartTime = null;
let totalFocusTime = 0;
let isPageVisible = true;

// Page Visibility API
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // 탭이 백그라운드로 이동
    if (focusStartTime) {
      totalFocusTime += Date.now() - focusStartTime;
      focusStartTime = null;
    }
    isPageVisible = false;
  } else {
    // 탭이 다시 포커스
    focusStartTime = Date.now();
    isPageVisible = true;
  }
});

// 30분마다 체크인 알림
setInterval(() => {
  if (isPageVisible) {
    showCheckInModal('아직도 공부 중이신가요? 😊');
  }
}, 30 * 60 * 1000);

function showCheckInModal(message) {
  const modal = document.getElementById('checkin-modal');
  modal.querySelector('.message').textContent = message;
  modal.style.display = 'block';
  
  // 10초 내 응답 없으면 자동으로 휴식으로 간주
  setTimeout(() => {
    if (modal.style.display === 'block') {
      pauseStudySession();
    }
  }, 10000);
}

// 체크인 응답
document.getElementById('yes-studying').addEventListener('click', () => {
  document.getElementById('checkin-modal').style.display = 'none';
  // 집중도 점수 증가
  updateFocusScore(+5);
});

document.getElementById('taking-break').addEventListener('click', () => {
  pauseStudySession();
  document.getElementById('checkin-modal').style.display = 'none';
});
```

### Browser Compatibility
| 기능 | Chrome | Safari | Firefox | Edge |
|------|--------|--------|---------|------|
| Page Visibility API | ✅ | ✅ | ✅ | ✅ |
| Background Timer | ✅ | ⚠️ (제한적) | ✅ | ✅ |
| Notification API | ✅ | ⚠️ (iOS 제약) | ✅ | ✅ |

### Alternatives Considered
- **순수 사용자 체크인**: 정확하지만 사용자 피로도 증가
- **Webcam 시선 추적**: 프라이버시 침해 우려, 개발 복잡도 증가
- **스마트워치 연동**: 하드웨어 의존성, 대부분 사용자 미보유

---

## 4. 차트 라이브러리 선택 - Chart.js vs. Google Charts vs. D3.js

### Decision
**Chart.js**를 CDN 방식으로 사용하여 학습 진도 시각화를 구현한다.

### Rationale
- **경량**: 60KB (minified + gzipped), 빠른 로딩
- **Vanilla JS 친화**: React 없이 바로 사용 가능
- **CDN 지원**: `<script src="https://cdn.jsdelivr.net/npm/chart.js">`로 즉시 사용
- **반응형**: 모바일 환경에서도 자동 리사이징
- **한국어 레이블**: 완벽 지원
- **충분한 차트 종류**: 막대, 선, 도넛, 레이더 차트 모두 지원

### Implementation Pattern
```javascript
// frontend/js/utils/chartHelper.js

function createWeeklyProgressChart(canvasId, weeklyData) {
  const ctx = document.getElementById(canvasId).getContext('2d');
  
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['월', '화', '수', '목', '금', '토', '일'],
      datasets: [{
        label: '학습 시간 (시간)',
        data: weeklyData.map(d => d.hours),
        backgroundColor: 'rgba(76, 175, 80, 0.6)',
        borderColor: 'rgba(76, 175, 80, 1)',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            font: { size: 18 }, // 시니어 친화
            stepSize: 2
          }
        },
        x: {
          ticks: {
            font: { size: 18 }
          }
        }
      },
      plugins: {
        legend: {
          labels: {
            font: { size: 20, weight: 'bold' }
          }
        }
      }
    }
  });
}

function createSubjectDistributionChart(canvasId, subjects) {
  const ctx = document.getElementById(canvasId).getContext('2d');
  
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: subjects.map(s => s.name),
      datasets: [{
        data: subjects.map(s => s.totalHours),
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', 
          '#4BC0C0', '#9966FF', '#FF9F40'
        ]
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 18 },
            padding: 20
          }
        }
      }
    }
  });
}
```

### Chart Types for StudyBuddy
| 차트 종류 | 용도 | 구현 난이도 |
|----------|------|------------|
| Bar Chart | 일별/주별 학습 시간 | 쉬움 |
| Line Chart | 진도율 추이 | 쉬움 |
| Doughnut Chart | 과목별 시간 비율 | 쉬움 |
| Radar Chart | 과목별 이해도 분석 | 보통 |

### Alternatives Considered
- **Google Charts**: 무료이지만 커스터마이징 제한적
- **D3.js**: 최고 수준 커스터마이징이지만 학습 곡선 가파름
- **ApexCharts**: 모던하고 인터랙티브하지만 Chart.js보다 무거움

---

## 5. PWA 오프라인 전략 - 학습 기록 로컬 저장

### Decision
**IndexedDB + Service Worker**를 사용하여 오프라인 환경에서도 학습 기록을 입력할 수 있도록 하고, 온라인 복귀 시 자동 동기화한다.

### Rationale
- **독서실 환경**: Wi-Fi 불안정한 독서실에서도 기록 가능
- **데이터 손실 방지**: 네트워크 오류로 기록이 사라지지 않음
- **백그라운드 동기화**: Background Sync API로 자동 업로드
- **용량**: IndexedDB는 수백 MB까지 저장 가능 (LocalStorage 5MB 제한 극복)

### Implementation Pattern
```javascript
// frontend/service-worker.js

// 오프라인 학습 기록 저장
self.addEventListener('fetch', (event) => {
  if (event.request.url.includes('/api/study-records') && event.request.method === 'POST') {
    event.respondWith(
      fetch(event.request)
        .catch(async () => {
          // 네트워크 실패 시 IndexedDB에 저장
          const data = await event.request.json();
          await saveToIndexedDB('pendingRecords', data);
          
          return new Response(JSON.stringify({ 
            success: true, 
            offline: true,
            message: '오프라인 상태입니다. 온라인 연결 시 자동으로 저장됩니다.' 
          }), {
            headers: { 'Content-Type': 'application/json' }
          });
        })
    );
  }
});

// 백그라운드 동기화
self.addEventListener('sync', async (event) => {
  if (event.tag === 'sync-study-records') {
    event.waitUntil(syncPendingRecords());
  }
});

async function syncPendingRecords() {
  const pendingRecords = await getAllFromIndexedDB('pendingRecords');
  
  for (const record of pendingRecords) {
    try {
      await fetch('/api/study-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      
      // 동기화 성공 시 로컬에서 삭제
      await deleteFromIndexedDB('pendingRecords', record.id);
    } catch (error) {
      console.error('Sync failed:', error);
      // 다음 동기화 시도 때 재시도
    }
  }
}
```

```javascript
// frontend/js/utils/storage.js

async function saveStudyRecordOffline(record) {
  const db = await openIndexedDB('studybuddy', 1);
  const tx = db.transaction('pendingRecords', 'readwrite');
  const store = tx.objectStore('pendingRecords');
  
  await store.add({
    id: generateUUID(),
    ...record,
    timestamp: Date.now(),
    synced: false
  });
  
  // 백그라운드 동기화 등록
  if ('serviceWorker' in navigator && 'sync' in registration) {
    await registration.sync.register('sync-study-records');
  }
  
  showToast('📝 학습 기록이 저장되었습니다 (오프라인)', 'info');
}
```

### Browser Support
| 기능 | Chrome | Safari | Firefox | Edge |
|------|--------|--------|---------|------|
| IndexedDB | ✅ | ✅ | ✅ | ✅ |
| Service Worker | ✅ | ✅ (iOS 11.3+) | ✅ | ✅ |
| Background Sync | ✅ | ❌ | ❌ | ✅ |

**Safari 대응**: Background Sync 미지원이므로, 앱 재실행 시 수동 동기화 트리거

### Alternatives Considered
- **LocalStorage only**: 용량 제한 (5MB), 동기 API로 성능 저하
- **No offline support**: 네트워크 필수, 독서실 환경 고려 부족

---

## 6. 커뮤니티 실시간 업데이트 - WebSocket vs. Polling vs. SSE

### Decision
**Short Polling** (30초 간격)을 사용하여 커뮤니티 랭킹 및 새 게시글을 업데이트한다.

### Rationale
- **구현 단순성**: fetch API만으로 구현 가능, WebSocket 서버 불필요
- **서버 부하**: 30초 간격이면 10,000명 접속 시에도 초당 333 요청 (감당 가능)
- **Vercel 호환**: Serverless Functions는 WebSocket 미지원
- **배터리 효율**: WebSocket보다 배터리 소모 적음
- **실시간성 타협**: 30초 지연은 랭킹/게시글 업데이트에 허용 가능

### Implementation Pattern
```javascript
// frontend/js/pages/community.js

let pollingInterval = null;

function startPolling() {
  // 초기 로드
  updateCommunityData();
  
  // 30초마다 업데이트
  pollingInterval = setInterval(async () => {
    if (document.visibilityState === 'visible') {
      await updateCommunityData();
    }
  }, 30000);
}

async function updateCommunityData() {
  try {
    const [ranking, posts] = await Promise.all([
      fetch(`/api/v1/communities/${communityId}/ranking`).then(r => r.json()),
      fetch(`/api/v1/communities/${communityId}/posts?limit=10`).then(r => r.json())
    ]);
    
    updateRankingUI(ranking);
    updatePostsUI(posts);
  } catch (error) {
    console.error('Failed to update community data:', error);
  }
}

// 페이지 떠날 때 polling 중단
window.addEventListener('beforeunload', () => {
  if (pollingInterval) {
    clearInterval(pollingInterval);
  }
});
```

### Performance Optimization
```javascript
// 백엔드에서 변경 감지 최적화
// backend/src/routes/community.js

router.get('/communities/:id/ranking', async (req, res) => {
  const { id } = req.params;
  const lastModified = req.headers['if-modified-since'];
  
  // 캐시된 랭킹 조회
  const cachedRanking = await redis.get(`ranking:${id}`);
  const cacheTimestamp = await redis.get(`ranking:${id}:timestamp`);
  
  // 변경사항 없으면 304 Not Modified
  if (lastModified && cacheTimestamp <= new Date(lastModified)) {
    return res.status(304).end();
  }
  
  // 변경사항 있으면 새 데이터 반환
  res.set('Last-Modified', new Date(cacheTimestamp).toUTCString());
  res.json(JSON.parse(cachedRanking));
});
```

### Alternatives Considered
- **WebSocket**: 실시간성 최고이지만 Vercel 미지원, 서버 비용 증가
- **SSE (Server-Sent Events)**: 서버→클라이언트만 가능, Vercel Serverless 제약
- **Long Polling**: Short Polling보다 복잡하고 이점 미미

---

## 7. Gemini API 한국어 프롬프트 최적화

### Decision
**교육 전문가 페르소나 + 구조화된 JSON 응답 + Few-shot 예시**를 포함한 프롬프트 템플릿을 사용한다.

### Rationale
- **한국 교육 컨텍스트**: 수능, 공무원 시험, 독학재수 등 한국 특화 용어 반영
- **일관된 응답**: JSON 형식 강제로 파싱 오류 방지
- **톤 앤 매너**: 20대 재수생/공시생에게 적합한 친근하고 격려하는 말투
- **Few-shot Learning**: 좋은 응답 예시를 포함하여 품질 향상

### Prompt Template Examples

#### 1. 학습 계획 생성
```javascript
const STUDY_PLAN_PROMPT = `
당신은 대치동 독학재수학원에서 10년간 재수생을 관리한 전문 학습 설계사입니다.

학생 정보:
- 이름: {name}
- 목표: {examType} {target}
- 현재 수준: {currentLevel}
- 하루 공부 가능 시간: {availableHours}시간
- 학습 스타일: {learningStyle}
- D-Day: {daysUntilExam}일

요구사항:
1. 과목별 일일 학습 시간 배분 (총 {availableHours}시간)
2. 주차별 마일스톤 (D-Day까지 주 단위 목표)
3. 취약 과목 집중 전략
4. 실전 모의고사 일정

응답 형식 (JSON):
{
  "dailySchedule": {
    "subjects": [
      {
        "name": "과목명",
        "hours": 시간(소수점 가능),
        "priority": 1-5,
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
  "mockExamSchedule": ["YYYY-MM-DD 형식 날짜 배열"]
}

중요:
- 비현실적인 계획은 금물 (실제 달성 가능한 목표)
- 휴식 시간 고려 (주 1-2일 여유)
- 슬럼프 대비 완충 기간 포함
`;
```

#### 2. AI 코칭 메시지
```javascript
const AI_COACHING_PROMPT = `
당신은 재수생의 멘탈을 관리하는 따뜻한 학습 코치입니다.

사용자 컨텍스트:
- 이름: {name}
- 최근 7일 학습 시간: {weeklyHours}시간 (목표 대비 {percentage}%)
- 취약 과목: {weakSubjects}
- 최근 슬럼프 징후: {slumpIndicators}

사용자 메시지:
"{userMessage}"

응답 가이드라인:
1. 공감으로 시작 (사용자 감정 인정)
2. 구체적인 조언 (3가지 실천 가능한 팁)
3. 격려 및 다음 액션

응답 형식 (JSON):
{
  "empathy": "공감 메시지 (50자)",
  "advice": [
    "조언1 (100자)",
    "조언2 (100자)",
    "조언3 (100자)"
  ],
  "encouragement": "격려 메시지 (50자)",
  "actionItem": "다음 행동 (30자)"
}

톤:
- 20대 또래 친구처럼 친근하게
- 존댓말 사용 ("~요", "~하세요")
- 과도한 긍정 금지 (현실적 조언)

예시:
입력: "요즘 영어가 너무 어려워서 포기하고 싶어요"
출력:
{
  "empathy": "영어 때문에 많이 힘드시죠. 충분히 이해해요.",
  "advice": [
    "하루 30분만 독해 1지문씩 풀어보세요. 완벽하지 않아도 괜찮아요.",
    "틀린 문제는 해설을 3번 읽고, 문장 구조를 표시해보세요.",
    "매일 5개 단어만 외워보세요. 적은 양이지만 꾸준히가 핵심이에요."
  ],
  "encouragement": "작은 성취가 쌓이면 자신감도 생길 거예요. 화이팅!",
  "actionItem": "오늘 독해 1지문 풀기"
}
`;
```

#### 3. 진도 분석 및 계획 조정
```javascript
const PROGRESS_ANALYSIS_PROMPT = `
당신은 데이터 기반으로 학습 계획을 조정하는 전문가입니다.

원래 계획:
{originalPlan}

실제 달성 현황 (최근 2주):
{actualProgress}

분석 요청:
1. 계획 대비 실제 달성률 (과목별)
2. 지연 원인 추정
3. 조정된 계획 (현실적으로 따라잡을 수 있는)

응답 형식 (JSON):
{
  "analysis": {
    "completionRate": 전체 달성률(%),
    "subjectPerformance": [
      {
        "subject": "과목명",
        "planned": 계획 시간,
        "actual": 실제 시간,
        "rate": 달성률(%),
        "issue": "문제점"
      }
    ],
    "delayReasons": ["지연 원인1", "원인2"]
  },
  "adjustedPlan": {
    "subjects": [
      {
        "name": "과목명",
        "adjustedHours": 조정된 시간,
        "reason": "조정 이유"
      }
    ],
    "recoveryStrategy": "따라잡기 전략 (150자)"
  },
  "warning": "경고 메시지 (필요시, 없으면 null)"
}

주의사항:
- 80% 이상 달성: 칭찬 + 약간 난이도 상향
- 50-80% 달성: 현실적 조정 + 격려
- 50% 미만: 경고 + 대폭 조정 (재설계 권장)
`;
```

### API Configuration
```javascript
// backend/src/services/aiCoachService.js

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const modelConfig = {
  model: "gemini-1.5-flash",
  generationConfig: {
    responseMimeType: "application/json",
    temperature: 0.7,  // 창의성과 일관성 균형
    topP: 0.9,
    topK: 40,
    maxOutputTokens: 2048
  },
  safetySettings: [
    {
      category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
      threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE
    }
  ]
};

async function getAICoaching(userId, message, context) {
  const model = genAI.getGenerativeModel(modelConfig);
  
  const prompt = AI_COACHING_PROMPT
    .replace('{name}', context.user.name)
    .replace('{weeklyHours}', context.weeklyHours)
    .replace('{percentage}', context.progressPercentage)
    .replace('{weakSubjects}', context.weakSubjects.join(', '))
    .replace('{slumpIndicators}', context.slumpIndicators.join(', '))
    .replace('{userMessage}', message);
  
  try {
    const result = await model.generateContent(prompt);
    const response = JSON.parse(result.response.text());
    
    // 응답 검증
    if (!response.empathy || !response.advice || response.advice.length < 3) {
      throw new Error('Invalid AI response structure');
    }
    
    return response;
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw error;
  }
}
```

---

## Summary of Key Decisions

| 항목 | 선택 기술 | 주요 이유 |
|------|----------|-----------|
| 학습 계획 생성 | Gemini 1.5 Flash (하이브리드) | 한국어 우수, 유연한 커리큘럼, 비용 효율 |
| 데이터베이스 | MongoDB | 스키마 유연성, 빠른 MVP, 시계열 데이터 |
| 집중도 모니터링 | Page Visibility + 체크인 | 자동 추적 + 정확도, 배터리 효율 |
| 차트 시각화 | Chart.js (CDN) | 경량, Vanilla JS 친화, 충분한 기능 |
| 오프라인 지원 | IndexedDB + Service Worker | 데이터 손실 방지, 독서실 환경 대응 |
| 실시간 업데이트 | Short Polling (30초) | 구현 단순, Vercel 호환, 충분한 실시간성 |
| AI 프롬프트 | 구조화된 JSON + Few-shot | 한국 교육 컨텍스트, 일관된 응답 |

---

## Performance Targets

| 지표 | 목표 | 측정 방법 |
|------|------|-----------|
| AI 코칭 응답 | 3초 이내 | Gemini API 응답 시간 측정 |
| 학습 기록 저장 | 1초 이내 | MongoDB 쓰기 완료까지 |
| 페이지 로딩 | 모바일 4G 기준 3초 | Lighthouse 성능 점수 80+ |
| 차트 렌더링 | 500ms 이내 | Chart.js 초기화 완료까지 |
| 오프라인 저장 | 즉시 | IndexedDB 쓰기 완료 |

---

## Risk Assessment

| 리스크 | 영향도 | 대응 방안 |
|--------|--------|-----------|
| Gemini API 응답 지연 | 높음 | 타임아웃 5초 설정 + 로딩 UI + 재시도 로직 |
| MongoDB Atlas 무료 한도 초과 | 중간 | 사용량 모니터링 + 압축 저장 + 유료 전환 준비 |
| IndexedDB 용량 부족 | 낮음 | 30일 이상 데이터 자동 삭제 + 서버 동기화 |
| 모바일 배터리 소모 | 중간 | Polling 간격 조정 + 백그라운드 작업 최소화 |
| iOS Safari PWA 제약 | 중간 | 핵심 기능은 웹에서 완전 동작 보장 |

---

## Next Steps

1. ✅ **Phase 0 완료**: 모든 기술 조사 완료
2. 🔄 **Phase 1 시작**: data-model.md, contracts 작성
3. 📝 **agent.md 업데이트**: 선택된 기술 스택 반영
4. 🧪 **프로토타입 검증**:
   - Gemini API 프롬프트 테스트 (학습 계획 생성)
   - Chart.js 차트 렌더링 테스트
   - IndexedDB 오프라인 저장/동기화 테스트
   - MongoDB 스키마 설계 검증

---

*Based on research conducted on 2025-11-05*  
*Ready to proceed to Phase 1: Design & Contracts*
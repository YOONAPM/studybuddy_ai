# StudyBuddy AI Development Guidelines

AI 어시스턴트용 프로젝트 컨텍스트 파일. Last updated: 2025-11-05

## Active Technologies
- **Backend**: Express.js, Node.js, MongoDB, Mongoose, Gemini API
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Testing**: Jest (unit), Supertest (API), Playwright (E2E)
- **Deployment**: Vercel (frontend), Railway/Render (backend)
- **Storage**: MongoDB (학습 데이터), LocalStorage (클라이언트 임시 데이터)

## Project Structure
```
backend/
├── src/
│   ├── models/           # Mongoose 모델 (User, StudyPlan, StudyRecord 등)
│   ├── services/         # 비즈니스 로직 (AI 코칭, 학습 계획, 진도 추적)
│   ├── routes/           # Express API 라우트
│   ├── middleware/       # 인증, 에러 핸들링, 로깅
│   ├── utils/            # 헬퍼 함수
│   └── server.js         # 서버 엔트리포인트
└── tests/
    ├── contract/         # API 계약 테스트
    ├── integration/      # 통합 테스트
    └── unit/             # 단위 테스트

frontend/
├── *.html                # 각 페이지별 HTML 파일
├── css/                  # 스타일시트
│   ├── common.css
│   ├── components.css
│   └── responsive.css
├── js/
│   ├── api/              # API 호출 레이어
│   ├── utils/            # 유틸리티 함수
│   ├── components/       # 재사용 컴포넌트
│   ├── pages/            # 페이지별 로직
│   ├── config.js         # 설정 (API URL 등)
│   └── app.js            # 앱 초기화
├── assets/               # 이미지, 아이콘, 폰트
├── manifest.json         # PWA 설정
└── service-worker.js     # 오프라인 지원
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/signup` - 회원가입
- `POST /api/v1/auth/login` - 로그인
- `GET /api/v1/auth/me` - 현재 사용자 정보

### Study Plan
- `POST /api/v1/study-plans` - AI 기반 학습 계획 생성
- `GET /api/v1/study-plans/:id` - 학습 계획 조회
- `PUT /api/v1/study-plans/:id` - 학습 계획 수정
- `GET /api/v1/study-plans/:id/progress` - 진도율 조회

### Study Record
- `POST /api/v1/study-records` - 학습 기록 생성
- `GET /api/v1/study-records` - 학습 기록 목록
- `GET /api/v1/study-records/analytics` - 학습 분석 데이터

### AI Coaching
- `POST /api/v1/ai-coaching/chat` - AI 코칭 메시지
- `GET /api/v1/ai-coaching/history` - 코칭 히스토리
- `POST /api/v1/ai-coaching/motivation` - 동기부여 메시지

### Life Record
- `POST /api/v1/life-records` - 생활 기록 생성
- `GET /api/v1/life-records` - 생활 기록 조회
- `GET /api/v1/life-records/analysis` - 생활 패턴 분석

### Focus Session
- `POST /api/v1/focus-sessions` - 집중 세션 시작
- `PUT /api/v1/focus-sessions/:id` - 집중 세션 체크인/종료
- `GET /api/v1/focus-sessions/report` - 집중도 리포트

### Community
- `GET /api/v1/communities` - 커뮤니티 목록
- `POST /api/v1/communities/:id/join` - 커뮤니티 참여
- `GET /api/v1/communities/:id/posts` - 게시글 목록
- `POST /api/v1/communities/:id/posts` - 게시글 작성
- `GET /api/v1/communities/:id/ranking` - 랭킹 조회

## Core Services

### 1. studyPlannerService
학습 계획 생성 및 조정 로직
- `generatePlan(userGoal, currentLevel, availableTime)` - AI 기반 학습 계획 생성
- `adjustPlan(planId, progressData)` - 진도에 따른 계획 조정
- `calculateOptimalSchedule(subjects, constraints)` - 최적 학습 스케줄

### 2. aiCoachService
Gemini API 연동 및 AI 코칭
- `sendMessage(userId, message, context)` - 코칭 메시지 전송
- `generateMotivation(userPattern)` - 맞춤형 동기부여 메시지
- `analyzeSlump(studyData)` - 슬럼프 분석 및 조언

### 3. progressTrackerService
진도 추적 및 분석
- `calculateProgress(planId, records)` - 진도율 계산
- `analyzeWeakPoints(records)` - 취약점 분석
- `generateWeeklyReport(userId)` - 주간 리포트 생성

### 4. lifeManagerService
생활 패턴 관리
- `analyzeLifePattern(records)` - 생활 패턴 분석
- `detectConditionIssues(pattern)` - 컨디션 저하 요인 감지
- `suggestImprovements(analysisResult)` - 개선 방안 제시

### 5. communityService
커뮤니티 관리
- `updateRanking(communityId)` - 랭킹 업데이트
- `moderateContent(postId)` - 콘텐츠 검수
- `matchStudyBuddy(userId)` - 스터디 메이트 매칭

## Code Style
- **JavaScript**: ES2022, async/await 패턴
- **모듈**: CommonJS (backend), ES6 modules (frontend)
- **에러 처리**: try-catch 블록 필수, 명확한 에러 메시지
- **로깅**: Winston 사용, 구조화된 로그
- **네이밍**: 
  - camelCase (함수, 변수)
  - PascalCase (클래스, Mongoose 모델)
  - UPPER_SNAKE_CASE (상수)
- **주석**: JSDoc 스타일, 복잡한 로직에는 설명 주석 필수

## Performance Requirements
- AI 코칭 응답: 3초 이내
- 학습 기록 저장: 1초 이내
- 페이지 로딩: 모바일 4G 기준 3초 이내
- 동시 접속자: 10,000명 지원
- 데이터베이스 쿼리: 인덱스 최적화

## Security Guidelines
- JWT 토큰: httpOnly, secure 설정
- 비밀번호: bcrypt 암호화 (saltRounds: 10)
- 환경변수: .env 파일 사용, .gitignore 등록
- API 요청: CORS 설정, Rate limiting
- 입력 검증: 모든 사용자 입력 검증 및 Sanitization

## Frontend Guidelines

### Vanilla JS 패턴
```javascript
// API 호출 예시
async function fetchStudyPlan(planId) {
  try {
    const response = await fetch(`${API_URL}/study-plans/${planId}`, {
      headers: {
        'Authorization': `Bearer ${getToken()}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch');
    return await response.json();
  } catch (error) {
    showToast('학습 계획을 불러오는데 실패했습니다', 'error');
    console.error(error);
  }
}
```

### DOM 조작
```javascript
// 동적 콘텐츠 렌더링
function renderStudyRecords(records) {
  const container = document.getElementById('records-container');
  container.innerHTML = records.map(record => `
    <div class="record-card">
      <h3>${record.subject}</h3>
      <p>${record.content}</p>
      <span class="time">${formatTime(record.duration)}</span>
    </div>
  `).join('');
}
```

### 이벤트 핸들링
```javascript
// 폼 제출 예시
document.getElementById('study-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  
  showLoading();
  await createStudyRecord(data);
  hideLoading();
  showToast('학습 기록이 저장되었습니다', 'success');
});
```

## Backend Guidelines

### Mongoose 모델 예시
```javascript
const studyRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  content: { type: String },
  understanding: { type: Number, min: 1, max: 5 }
}, { timestamps: true });

studyRecordSchema.index({ userId: 1, startTime: -1 });
```

### Express 라우트 예시
```javascript
router.post('/study-records', auth, async (req, res) => {
  try {
    const record = new StudyRecord({
      userId: req.user.id,
      ...req.body
    });
    await record.save();
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});
```

### Gemini API 연동 예시
```javascript
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function getAICoaching(userMessage, context) {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  const prompt = `
    당신은 재수생/공시생을 위한 전문 학습 코치입니다.
    사용자의 학습 컨텍스트: ${JSON.stringify(context)}
    사용자 메시지: ${userMessage}
    
    맞춤형 조언을 제공하세요.
  `;
  
  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

## Testing Guidelines

### Contract Test 예시
```javascript
describe('POST /api/v1/study-plans', () => {
  it('should return 201 with valid plan data', async () => {
    const response = await request(app)
      .post('/api/v1/study-plans')
      .set('Authorization', `Bearer ${token}`)
      .send({
        goal: '2026 수능',
        targetScore: '수학 1등급',
        availableHours: 10
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('planId');
    expect(response.body.subjects).toBeInstanceOf(Array);
  });
});
```

### Integration Test 예시
```javascript
describe('Onboarding Flow', () => {
  it('should complete user onboarding successfully', async () => {
    // 1. 회원가입
    const signupRes = await request(app)
      .post('/api/v1/auth/signup')
      .send({ email: 'test@example.com', password: 'password123' });
    
    const token = signupRes.body.token;
    
    // 2. 학습 계획 생성
    const planRes = await request(app)
      .post('/api/v1/study-plans')
      .set('Authorization', `Bearer ${token}`)
      .send({ goal: '공무원 9급', availableHours: 8 });
    
    expect(planRes.status).toBe(201);
    expect(planRes.body.plan).toBeDefined();
  });
});
```

## Common Pitfalls & Solutions

### 1. API 키 관리
❌ **Wrong**: 코드에 하드코딩
```javascript
const GEMINI_KEY = 'AIzaSy...'; // 절대 금지!
```

✅ **Right**: 환경변수 사용
```javascript
const GEMINI_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_KEY) throw new Error('GEMINI_API_KEY not set');
```

### 2. 한국어 처리
❌ **Wrong**: UTF-8 인코딩 누락
```javascript
res.send('한글 응답'); // 깨질 수 있음
```

✅ **Right**: 명시적 인코딩
```javascript
res.setHeader('Content-Type', 'application/json; charset=utf-8');
res.json({ message: '한글 응답' });
```

### 3. 인증 토큰 관리
❌ **Wrong**: LocalStorage에 평문 저장
```javascript
localStorage.setItem('token', token);
```

✅ **Right**: httpOnly 쿠키 또는 암호화
```javascript
// Backend: httpOnly 쿠키로 전송
res.cookie('token', token, { httpOnly: true, secure: true });
```

### 4. 에러 핸들링
❌ **Wrong**: 에러 무시
```javascript
fetch('/api/data').then(res => res.json());
```

✅ **Right**: 명확한 에러 처리
```javascript
try {
  const res = await fetch('/api/data');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data;
} catch (error) {
  console.error('API 호출 실패:', error);
  showToast('데이터를 불러올 수 없습니다', 'error');
}
```

### 5. MongoDB 연결
❌ **Wrong**: 연결 확인 없이 사용
```javascript
mongoose.connect(MONGODB_URI);
app.listen(PORT); // 연결 전에 서버 시작
```

✅ **Right**: 연결 확인 후 시작
```javascript
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT);
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
```

## Development Workflow

### 1. 새 기능 개발 시
```bash
# 1. Feature branch 생성
git checkout -b feature/ai-coaching-chat

# 2. Contract test 작성 (TDD)
# tests/contract/aiCoaching-contract.test.js

# 3. 테스트 실행 (실패 확인)
npm test

# 4. 구현
# backend/src/routes/aiCoaching.js

# 5. 테스트 통과 확인
npm test

# 6. 커밋
git add .
git commit -m "test: add AI coaching chat contract test"
git commit -m "feat: implement AI coaching chat endpoint"
```

### 2. 환경 설정
```bash
# Backend
cd backend
cp .env.example .env
# .env 파일 편집 (GEMINI_API_KEY, MONGODB_URI 등)
npm install
npm run dev

# Frontend (별도 터미널)
cd frontend
# Live Server 실행 (VS Code 확장) 또는
python -m http.server 8000
```

### 3. 배포
```bash
# Frontend (Vercel)
cd frontend
vercel deploy

# Backend (Railway)
cd backend
railway up
```

## Recent Changes
1. **v1.0.0**: 프로젝트 초기 설정 완료 (2025-11-05)
2. **계획**: Gemini API 연동 및 학습 계획 생성 로직 구현
3. **예정**: 커뮤니티 기능 및 랭킹 시스템 구현

## Development Principles
- **TDD**: Contract tests → Implementation 순서 엄수
- **모듈화**: 각 기능을 독립적인 서비스로 분리
- **사용자 중심**: 재수생/공시생의 실제 학습 패턴 반영
- **성능 최적화**: 모바일 환경 우선 고려
- **보안**: 개인 학습 데이터 암호화 및 안전한 저장

## Gemini API Best Practices

### 프롬프트 엔지니어링
```javascript
// 좋은 프롬프트 구조
const prompt = `
역할: 당신은 10년 경력의 입시/공시 전문 학습 코치입니다.

컨텍스트:
- 사용자: ${user.name} (목표: ${user.goal})
- 최근 학습 패턴: ${JSON.stringify(recentStudy)}
- 현재 진도율: ${progressRate}%

작업: 다음 사용자의 질문에 맞춤형 조언을 제공하세요.
질문: ${userQuestion}

답변 형식:
1. 공감 및 상황 분석
2. 구체적인 조언 (3가지)
3. 다음 액션 아이템

답변은 친근하고 격려하는 톤으로, 300자 이내로 작성하세요.
`;
```

### 응답 시간 최적화
```javascript
// 스트리밍 응답 사용
async function streamAIResponse(prompt) {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  const result = await model.generateContentStream(prompt);
  
  let text = '';
  for await (const chunk of result.stream) {
    text += chunk.text();
    // 클라이언트에 부분 응답 전송 (SSE 또는 WebSocket)
  }
  return text;
}
```

<!-- MANUAL ADDITIONS START -->
<!-- 프로젝트별 특수 요구사항이나 제약사항을 여기에 기록 -->
<!-- MANUAL ADDITIONS END -->
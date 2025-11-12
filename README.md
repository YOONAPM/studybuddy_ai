# StudyBuddy AI - AI 기반 맞춤형 독학 코칭 플랫폼

재수생, N수생, 공시생을 위한 AI 기반 독학 코칭 플랫폼. 대치동 독재학원의 전문 학습관리를 디지털화하여 개인 맞춤형 학습 계획, 실시간 진도 추적, AI 코칭, 생활 관리, 커뮤니티 기능을 제공합니다.

## 🎯 현재 개발 상태

**Phase 0-7 완료** (2025-11-10)
- ✅ 총 103개 테스트 통과
- ✅ 코드 커버리지: 78.03%
- ✅ TDD 방식 개발 완료

완료된 기능:
- Phase 1: User Authentication (13 tests)
- Phase 2: Study Plan Generation (14 tests)
- Phase 3: Study Record & Progress (14 tests)
- Phase 4: AI Coaching (14 tests)
- Phase 5: Focus Session (14 tests)
- Phase 6: Life Record (15 tests)
- Phase 7: Community (19 tests)

📄 **[핸드오버 문서 보기](docs/HANDOVER.md)**

## 주요 기능

### 📚 맞춤형 학습 계획
- 목표, 현재 실력, 학습 스타일을 분석하여 AI가 최적의 커리큘럼 생성
- 과목별 일일 학습 시간 배분 및 주차별 마일스톤 제공

### 📊 실시간 진도 추적
- 과목별 학습 시간과 진도율을 시각화
- AI가 진도 지연 시 자동으로 계획 조정

### 🤖 AI 코칭 & 동기부여
- Google Gemini API 기반 맞춤형 학습 코칭
- 슬럼프 극복 및 동기부여 메시지 제공

### 💪 생활 관리
- 수면, 식사, 운동 패턴 분석
- 학습 효율성과 생활 패턴의 상관관계 분석

### ⏱️ 집중도 모니터링
- 실제 학습 시간 추적 및 집중도 리포트 제공
- 주기적인 체크인으로 실제 학습 시간 검증

### 👥 커뮤니티 & 랭킹
- 같은 목표를 가진 학습자들과 진도 공유
- 주간 학습량 랭킹 및 성취 배지 시스템

## 기술 스택

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose ODM)
- **AI**: Google Gemini 1.5 Flash API
- **Authentication**: JWT, bcrypt
- **Logging**: Winston
- **Testing**: Jest, Supertest

### Frontend
- **HTML5, CSS3, Vanilla JavaScript** (ES2022)
- **Charts**: Chart.js (CDN)
- **PWA**: Service Worker, IndexedDB

## 프로젝트 구조

```
studybuddy_ai/
├── backend/
│   ├── src/
│   │   ├── config/          # 설정 파일 (database.js)
│   │   ├── models/          # Mongoose 모델
│   │   ├── services/        # 비즈니스 로직
│   │   ├── routes/          # Express 라우트
│   │   ├── middleware/      # 미들웨어 (auth, error, logger)
│   │   ├── utils/           # 유틸리티 함수
│   │   └── server.js        # 서버 엔트리포인트
│   ├── tests/
│   │   ├── contract/        # API 계약 테스트
│   │   ├── integration/     # 통합 테스트
│   │   └── unit/            # 단위 테스트
│   └── package.json
│
├── frontend/
│   ├── css/                 # 스타일시트
│   │   ├── common.css
│   │   ├── components.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── api/             # API 호출 레이어
│   │   ├── utils/           # 유틸리티 함수
│   │   ├── components/      # 재사용 컴포넌트
│   │   ├── pages/           # 페이지별 로직
│   │   ├── config.js        # 설정
│   │   └── app.js           # 앱 초기화
│   ├── assets/              # 이미지, 아이콘, 폰트
│   ├── index.html           # 랜딩 페이지
│   ├── manifest.json        # PWA 설정
│   └── service-worker.js    # 오프라인 지원
│
└── docs/                    # 프로젝트 문서
    ├── spec_studybuddy_ai.md      # 기능 명세서
    ├── plan_studybuddy_ai.md      # 구현 계획
    ├── tasks_studybuddy_ai.md     # 개발 태스크 목록
    ├── agent_studybuddy_ai.md     # AI 개발 가이드
    └── research_studybuddy_ai.md  # 기술 조사
```

## 설치 및 실행

### 사전 요구사항
- Node.js 18 이상
- MongoDB (로컬 또는 MongoDB Atlas)
- Google Gemini API 키

### Backend 설정

1. 의존성 설치
```bash
cd backend
npm install
```

2. 환경변수 설정
```bash
cp .env.example .env
```

`.env` 파일을 열어 다음 내용을 설정하세요:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/studybuddy
JWT_SECRET=your-super-secret-jwt-key
GEMINI_API_KEY=your-gemini-api-key-here
```

3. 서버 실행
```bash
# 개발 모드 (nodemon)
npm run dev

# 프로덕션 모드
npm start
```

### Frontend 설정

1. Frontend 디렉토리로 이동
```bash
cd frontend
```

2. 로컬 서버 실행 (여러 옵션 중 선택)

**옵션 1: VS Code Live Server**
- VS Code에서 `index.html` 파일을 열고 Live Server 확장을 사용

**옵션 2: Python HTTP Server**
```bash
python -m http.server 8000
```

**옵션 3: Node.js HTTP Server**
```bash
npx http-server -p 8000
```

3. 브라우저에서 접속
```
http://localhost:8000
```

## 테스트

### 현재 테스트 현황
```
Test Suites: 7 passed, 7 total
Tests:       103 passed, 103 total
Code Coverage: 78.03%
```

### Backend 테스트 실행
```bash
cd backend

# 모든 테스트 실행
npm test

# Contract 테스트만 실행
npm run test:contract

# 커버리지 포함
npm test -- --coverage

# Watch 모드
npm run test:watch
```

**테스트 파일:**
- `auth-contract.test.js` (13 tests) ✅
- `studyPlan-contract.test.js` (14 tests) ✅
- `studyRecord-contract.test.js` (14 tests) ✅
- `aiCoaching-contract.test.js` (14 tests) ✅
- `focusSession-contract.test.js` (14 tests) ✅
- `lifeRecord-contract.test.js` (15 tests) ✅
- `community-contract.test.js` (19 tests) ✅

## API 문서

### Base URL
- Development: `http://localhost:5000/api/v1`
- Production: `https://your-domain.com/api/v1`

### 주요 엔드포인트

#### Authentication
- `POST /auth/signup` - 회원가입
- `POST /auth/login` - 로그인
- `GET /auth/me` - 현재 사용자 정보
- `POST /auth/logout` - 로그아웃

#### Study Plans
- `POST /study-plans` - AI 기반 학습 계획 생성
- `GET /study-plans/active` - 활성 학습 계획 조회
- `GET /study-plans/:id` - 학습 계획 조회
- `PUT /study-plans/:id` - 학습 계획 수정
- `DELETE /study-plans/:id` - 학습 계획 삭제
- `GET /study-plans/:id/progress` - 진도율 조회

#### Study Records
- `POST /study-records` - 학습 기록 생성
- `GET /study-records` - 학습 기록 목록 (필터링 지원)
- `GET /study-records/analytics` - 학습 분석 데이터
- `PUT /study-records/:id` - 학습 기록 수정
- `DELETE /study-records/:id` - 학습 기록 삭제

#### AI Coaching
- `POST /ai-coaching/ask` - AI에게 질문하기
- `POST /ai-coaching/motivation` - 동기부여 메시지
- `POST /ai-coaching/strategy` - 과목별 학습 전략
- `POST /ai-coaching/analyze-progress` - 진도 분석
- `GET /ai-coaching/daily-tip` - 오늘의 학습 팁

#### Focus Sessions
- `POST /focus-sessions` - 집중 세션 시작
- `PUT /focus-sessions/:id/complete` - 세션 완료
- `GET /focus-sessions` - 세션 목록 조회
- `GET /focus-sessions/stats` - 세션 통계
- `DELETE /focus-sessions/:id` - 세션 삭제

#### Life Records
- `POST /life-records` - 생활 기록 생성 (수면/식사/운동)
- `GET /life-records` - 생활 기록 목록 (필터링 지원)
- `GET /life-records/analytics` - 생활 패턴 분석
- `PUT /life-records/:id` - 생활 기록 수정
- `DELETE /life-records/:id` - 생활 기록 삭제

#### Community
- `POST /community/posts` - 게시글 작성
- `GET /community/posts` - 게시글 목록 (카테고리 필터링, 페이지네이션)
- `GET /community/posts/:id` - 게시글 상세 조회
- `PUT /community/posts/:id` - 게시글 수정
- `DELETE /community/posts/:id` - 게시글 삭제
- `POST /community/posts/:id/like` - 게시글 좋아요 토글
- `POST /community/posts/:id/comments` - 댓글 작성
- `GET /community/posts/:id/comments` - 댓글 목록 조회
- `DELETE /community/comments/:id` - 댓글 삭제

자세한 API 문서는 `docs/HANDOVER.md`를 참고하세요.

## 개발 워크플로우

### TDD (Test-Driven Development)
1. Contract test 작성
2. 테스트 실패 확인
3. 기능 구현
4. 테스트 통과 확인
5. 리팩토링

### Git 커밋 컨벤션
```
test: add user authentication contract tests
feat: implement user authentication API
fix: resolve JWT token expiration issue
docs: update API documentation
style: format code with eslint
refactor: simplify studyPlannerService logic
```

## 배포

### Frontend 배포 (Vercel)
```bash
cd frontend
vercel deploy
```

### Backend 배포 (Railway/Render)
```bash
cd backend
railway up
# 또는
render deploy
```

## 성능 목표
- AI 코칭 응답: 3초 이내
- 학습 기록 저장: 1초 이내
- 페이지 로딩: 모바일 4G 기준 3초 이내
- 동시 접속자: 10,000명 지원

## 라이선스
MIT

## 기여
프로젝트에 기여하고 싶으시다면 Pull Request를 보내주세요.

## 문의
문의사항이 있으시면 Issues를 통해 연락주세요.

---

**StudyBuddy AI** - 대치동 독재학원 수준의 관리를 월 3만원에

# Tasks: StudyBuddy AI - AI 기반 맞춤형 독학 코칭 플랫폼

**Input**: Design documents from `/specs/001-studybuddy-core/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
   → Extract: tech stack, libraries, structure
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, CLI commands
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All contracts have tests?
   → All entities have models?
   → All endpoints implemented?
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Web app**: `backend/src/`, `frontend/`
- Paths shown below assume web app structure per plan.md

---

## Phase 3.1: Setup & Configuration
- [ ] T001 프로젝트 폴더 구조 생성: backend/, frontend/, tests/, specs/
- [ ] T002 [P] Backend package.json 초기화 및 의존성 설치 (Express, Mongoose, JWT, bcrypt, Gemini SDK, dotenv, cors, Winston)
- [ ] T003 [P] Frontend index.html 기본 구조 생성 (랜딩 페이지)
- [ ] T004 [P] ESLint 및 Prettier 설정 (JavaScript)
- [ ] T005 [P] .env.example 파일 생성 및 환경변수 문서화
- [ ] T006 MongoDB 연결 설정 in backend/src/config/database.js
- [ ] T007 [P] backend/src/server.js 기본 서버 구조 생성
- [ ] T008 [P] frontend/js/config.js 생성 (API_URL 등 상수)

---

## Phase 3.2: Contract Tests First (TDD) ⚠️ MUST COMPLETE BEFORE 3.3
**CRITICAL: These tests MUST be written and MUST FAIL before ANY implementation**

### Auth API Contract Tests
- [ ] T009 [P] Contract test POST /api/v1/auth/signup in tests/contract/auth-contract.test.js
- [ ] T010 [P] Contract test POST /api/v1/auth/login in tests/contract/auth-contract.test.js
- [ ] T011 [P] Contract test GET /api/v1/auth/me in tests/contract/auth-contract.test.js

### Study Plan API Contract Tests
- [ ] T012 [P] Contract test POST /api/v1/study-plans in tests/contract/studyPlan-contract.test.js
- [ ] T013 [P] Contract test GET /api/v1/study-plans/:id in tests/contract/studyPlan-contract.test.js
- [ ] T014 [P] Contract test PUT /api/v1/study-plans/:id in tests/contract/studyPlan-contract.test.js
- [ ] T015 [P] Contract test GET /api/v1/study-plans/:id/progress in tests/contract/studyPlan-contract.test.js

### Study Record API Contract Tests
- [ ] T016 [P] Contract test POST /api/v1/study-records in tests/contract/studyRecord-contract.test.js
- [ ] T017 [P] Contract test GET /api/v1/study-records in tests/contract/studyRecord-contract.test.js
- [ ] T018 [P] Contract test GET /api/v1/study-records/analytics in tests/contract/studyRecord-contract.test.js

### AI Coaching API Contract Tests
- [ ] T019 [P] Contract test POST /api/v1/ai-coaching/chat in tests/contract/aiCoaching-contract.test.js
- [ ] T020 [P] Contract test GET /api/v1/ai-coaching/history in tests/contract/aiCoaching-contract.test.js
- [ ] T021 [P] Contract test POST /api/v1/ai-coaching/motivation in tests/contract/aiCoaching-contract.test.js

### Life Record API Contract Tests
- [ ] T022 [P] Contract test POST /api/v1/life-records in tests/contract/life-contract.test.js
- [ ] T023 [P] Contract test GET /api/v1/life-records/analysis in tests/contract/life-contract.test.js

### Focus Session API Contract Tests
- [ ] T024 [P] Contract test POST /api/v1/focus-sessions in tests/contract/focus-contract.test.js
- [ ] T025 [P] Contract test PUT /api/v1/focus-sessions/:id in tests/contract/focus-contract.test.js

### Community API Contract Tests
- [ ] T026 [P] Contract test GET /api/v1/communities in tests/contract/community-contract.test.js
- [ ] T027 [P] Contract test POST /api/v1/communities/:id/posts in tests/contract/community-contract.test.js
- [ ] T028 [P] Contract test GET /api/v1/communities/:id/ranking in tests/contract/community-contract.test.js

---

## Phase 3.3: Backend Models (ONLY after tests are failing)
- [ ] T029 [P] User 모델 생성 in backend/src/models/User.js
- [ ] T030 [P] StudyPlan 모델 생성 in backend/src/models/StudyPlan.js
- [ ] T031 [P] StudyRecord 모델 생성 in backend/src/models/StudyRecord.js
- [ ] T032 [P] LifeRecord 모델 생성 in backend/src/models/LifeRecord.js
- [ ] T033 [P] AICoaching 모델 생성 in backend/src/models/AICoaching.js
- [ ] T034 [P] FocusSession 모델 생성 in backend/src/models/FocusSession.js
- [ ] T035 [P] Community 모델 생성 in backend/src/models/Community.js
- [ ] T036 [P] Post 모델 생성 in backend/src/models/Post.js
- [ ] T037 [P] Comment 모델 생성 in backend/src/models/Comment.js
- [ ] T038 [P] Achievement 모델 생성 in backend/src/models/Achievement.js
- [ ] T039 [P] Ranking 모델 생성 in backend/src/models/Ranking.js

---

## Phase 3.4: Backend Services
- [ ] T040 [P] studyPlannerService.js 생성 (AI 기반 학습 계획 생성 로직) in backend/src/services/studyPlannerService.js
- [ ] T041 [P] aiCoachService.js 생성 (Gemini API 연동 및 코칭 로직) in backend/src/services/aiCoachService.js
- [ ] T042 [P] progressTrackerService.js 생성 (진도 추적 및 분석) in backend/src/services/progressTrackerService.js
- [ ] T043 [P] lifeManagerService.js 생성 (생활 패턴 분석) in backend/src/services/lifeManagerService.js
- [ ] T044 [P] communityService.js 생성 (커뮤니티 로직) in backend/src/services/communityService.js

---

## Phase 3.5: Backend Middleware
- [ ] T045 [P] auth.js 미들웨어 생성 (JWT 인증) in backend/src/middleware/auth.js
- [ ] T046 [P] errorHandler.js 미들웨어 생성 in backend/src/middleware/errorHandler.js
- [ ] T047 [P] logger.js 미들웨어 생성 (Winston 로깅) in backend/src/middleware/logger.js

---

## Phase 3.6: Backend API Routes & Controllers

### Auth Routes
- [ ] T048 POST /api/v1/auth/signup 구현 in backend/src/routes/auth.js
- [ ] T049 POST /api/v1/auth/login 구현 in backend/src/routes/auth.js
- [ ] T050 GET /api/v1/auth/me 구현 in backend/src/routes/auth.js

### Study Plan Routes
- [ ] T051 POST /api/v1/study-plans 구현 in backend/src/routes/studyPlan.js
- [ ] T052 GET /api/v1/study-plans/:id 구현 in backend/src/routes/studyPlan.js
- [ ] T053 PUT /api/v1/study-plans/:id 구현 in backend/src/routes/studyPlan.js
- [ ] T054 GET /api/v1/study-plans/:id/progress 구현 in backend/src/routes/studyPlan.js

### Study Record Routes
- [ ] T055 POST /api/v1/study-records 구현 in backend/src/routes/studyRecord.js
- [ ] T056 GET /api/v1/study-records 구현 in backend/src/routes/studyRecord.js
- [ ] T057 PUT /api/v1/study-records/:id 구현 in backend/src/routes/studyRecord.js
- [ ] T058 GET /api/v1/study-records/analytics 구현 in backend/src/routes/studyRecord.js

### AI Coaching Routes
- [ ] T059 POST /api/v1/ai-coaching/chat 구현 in backend/src/routes/aiCoaching.js
- [ ] T060 GET /api/v1/ai-coaching/history 구현 in backend/src/routes/aiCoaching.js
- [ ] T061 POST /api/v1/ai-coaching/motivation 구현 in backend/src/routes/aiCoaching.js

### Life Record Routes
- [ ] T062 POST /api/v1/life-records 구현 in backend/src/routes/lifeRecord.js
- [ ] T063 GET /api/v1/life-records 구현 in backend/src/routes/lifeRecord.js
- [ ] T064 GET /api/v1/life-records/analysis 구현 in backend/src/routes/lifeRecord.js

### Focus Session Routes
- [ ] T065 POST /api/v1/focus-sessions 구현 in backend/src/routes/focus.js
- [ ] T066 PUT /api/v1/focus-sessions/:id 구현 in backend/src/routes/focus.js
- [ ] T067 GET /api/v1/focus-sessions/report 구현 in backend/src/routes/focus.js

### Community Routes
- [ ] T068 GET /api/v1/communities 구현 in backend/src/routes/community.js
- [ ] T069 GET /api/v1/communities/:id 구현 in backend/src/routes/community.js
- [ ] T070 POST /api/v1/communities/:id/join 구현 in backend/src/routes/community.js
- [ ] T071 GET /api/v1/communities/:id/posts 구현 in backend/src/routes/community.js
- [ ] T072 POST /api/v1/communities/:id/posts 구현 in backend/src/routes/community.js
- [ ] T073 GET /api/v1/posts/:id 구현 in backend/src/routes/community.js
- [ ] T074 POST /api/v1/posts/:id/comments 구현 in backend/src/routes/community.js
- [ ] T075 GET /api/v1/communities/:id/ranking 구현 in backend/src/routes/community.js

### Achievement Routes
- [ ] T076 GET /api/v1/achievements 구현 in backend/src/routes/achievement.js
- [ ] T077 GET /api/v1/achievements/available 구현 in backend/src/routes/achievement.js

---

## Phase 3.7: Backend Utilities
- [ ] T078 [P] validators.js 생성 (입력 검증 헬퍼) in backend/src/utils/validators.js
- [ ] T079 [P] dateHelper.js 생성 (날짜 유틸리티) in backend/src/utils/dateHelper.js

---

## Phase 3.8: Frontend HTML Pages

### Auth & Onboarding Pages
- [ ] T080 [P] login.html 생성 (로그인 페이지) in frontend/login.html
- [ ] T081 [P] signup.html 생성 (회원가입 페이지) in frontend/signup.html
- [ ] T082 [P] onboarding.html 생성 (초기 설정: 목표, 현재 실력, 학습 스타일) in frontend/onboarding.html

### Main Dashboard
- [ ] T083 dashboard.html 생성 (메인 대시보드: 오늘의 진도, 주간 차트) in frontend/dashboard.html

### Study Pages
- [ ] T084 [P] study-planner.html 생성 (학습 계획 생성 페이지) in frontend/study-planner.html
- [ ] T085 [P] study-record.html 생성 (학습 기록 입력 페이지) in frontend/study-record.html
- [ ] T086 [P] progress.html 생성 (진도 현황 시각화 페이지) in frontend/progress.html

### AI Coaching Page
- [ ] T087 ai-coach.html 생성 (AI 코칭 채팅 페이지) in frontend/ai-coach.html

### Life & Focus Pages
- [ ] T088 [P] life-record.html 생성 (생활 기록 페이지) in frontend/life-record.html
- [ ] T089 [P] focus-timer.html 생성 (집중 타이머 페이지) in frontend/focus-timer.html

### Community Pages
- [ ] T090 [P] community.html 생성 (커뮤니티 메인: 그룹 목록) in frontend/community.html
- [ ] T091 [P] community-detail.html 생성 (커뮤니티 상세: 게시글 목록, 랭킹) in frontend/community-detail.html
- [ ] T092 [P] post-detail.html 생성 (게시글 상세: 댓글) in frontend/post-detail.html
- [ ] T093 [P] post-create.html 생성 (게시글 작성) in frontend/post-create.html

### Profile Page
- [ ] T094 profile.html 생성 (프로필: 배지, 랭킹) in frontend/profile.html

---

## Phase 3.9: Frontend CSS Styling

### Common Styles
- [ ] T095 [P] common.css 생성 (전역 스타일, 리셋, 타이포그래피) in frontend/css/common.css
- [ ] T096 [P] components.css 생성 (버튼, 폼, 카드, 모달 등 재사용 컴포넌트) in frontend/css/components.css

### Page-Specific Styles
- [ ] T097 [P] dashboard.css 생성 in frontend/css/dashboard.css
- [ ] T098 [P] study.css 생성 (학습 관련 페이지 스타일) in frontend/css/study.css
- [ ] T099 [P] community.css 생성 in frontend/css/community.css

### Responsive Design
- [ ] T100 responsive.css 생성 (모바일 반응형: 768px, 480px 브레이크포인트) in frontend/css/responsive.css

---

## Phase 3.10: Frontend JavaScript - API Layer

### API Services
- [ ] T101 [P] authAPI.js 생성 (회원가입, 로그인, 토큰 관리) in frontend/js/api/authAPI.js
- [ ] T102 [P] studyAPI.js 생성 (학습 계획, 학습 기록 API) in frontend/js/api/studyAPI.js
- [ ] T103 [P] aiAPI.js 생성 (AI 코칭 API) in frontend/js/api/aiAPI.js
- [ ] T104 [P] lifeAPI.js 생성 (생활 기록 API) in frontend/js/api/lifeAPI.js
- [ ] T105 [P] communityAPI.js 생성 (커뮤니티 API) in frontend/js/api/communityAPI.js

---

## Phase 3.11: Frontend JavaScript - Utilities

### Helper Functions
- [ ] T106 [P] auth.js 생성 (JWT 토큰 저장/조회/삭제, 인증 체크) in frontend/js/utils/auth.js
- [ ] T107 [P] storage.js 생성 (LocalStorage 헬퍼) in frontend/js/utils/storage.js
- [ ] T108 [P] dateHelper.js 생성 (날짜 포맷팅) in frontend/js/utils/dateHelper.js
- [ ] T109 [P] validator.js 생성 (폼 검증) in frontend/js/utils/validator.js
- [ ] T110 [P] chartHelper.js 생성 (Chart.js 래퍼 함수) in frontend/js/utils/chartHelper.js

---

## Phase 3.12: Frontend JavaScript - Components

### Reusable Components
- [ ] T111 [P] header.js 생성 (공통 헤더 렌더링) in frontend/js/components/header.js
- [ ] T112 [P] sidebar.js 생성 (공통 사이드바 네비게이션) in frontend/js/components/sidebar.js
- [ ] T113 [P] loading.js 생성 (로딩 스피너) in frontend/js/components/loading.js
- [ ] T114 [P] modal.js 생성 (모달 컴포넌트) in frontend/js/components/modal.js
- [ ] T115 [P] toast.js 생성 (토스트 알림) in frontend/js/components/toast.js

---

## Phase 3.13: Frontend JavaScript - Page Logic

### Auth & Onboarding Logic
- [ ] T116 [P] login.js 생성 (로그인 폼 핸들링) in frontend/js/pages/login.js
- [ ] T117 [P] signup.js 생성 (회원가입 폼 핸들링) in frontend/js/pages/signup.js
- [ ] T118 onboarding.js 생성 (온보딩 스텝 관리 및 학습 계획 생성 요청) in frontend/js/pages/onboarding.js

### Dashboard Logic
- [ ] T119 dashboard.js 생성 (오늘의 진도, 주간 차트 렌더링) in frontend/js/pages/dashboard.js

### Study Logic
- [ ] T120 [P] studyPlanner.js 생성 (학습 계획 생성 및 수정) in frontend/js/pages/studyPlanner.js
- [ ] T121 [P] studyRecord.js 생성 (학습 기록 입력 폼) in frontend/js/pages/studyRecord.js
- [ ] T122 progress.js 생성 (진도 현황 차트 및 분석 데이터) in frontend/js/pages/progress.js

### AI Coaching Logic
- [ ] T123 aiCoach.js 생성 (채팅 인터페이스, 메시지 전송/수신) in frontend/js/pages/aiCoach.js

### Life & Focus Logic
- [ ] T124 [P] lifeRecord.js 생성 (생활 패턴 기록 폼) in frontend/js/pages/lifeRecord.js
- [ ] T125 focusTimer.js 생성 (집중 타이머 로직, 체크인 알림) in frontend/js/pages/focusTimer.js

### Community Logic
- [ ] T126 [P] community.js 생성 (커뮤니티 목록 및 그룹 참여) in frontend/js/pages/community.js
- [ ] T127 [P] postDetail.js 생성 (게시글 상세 및 댓글) in frontend/js/pages/postDetail.js
- [ ] T128 [P] postCreate.js 생성 (게시글 작성) in frontend/js/pages/postCreate.js

### Profile Logic
- [ ] T129 profile.js 생성 (프로필 조회, 배지 목록, 랭킹) in frontend/js/pages/profile.js

---

## Phase 3.14: Frontend App Initialization
- [ ] T130 app.js 생성 (앱 초기화, 라우팅, 인증 체크) in frontend/js/app.js

---

## Phase 3.15: Integration Tests
- [ ] T131 [P] 신규 사용자 온보딩 플로우 통합 테스트 in tests/integration/onboarding.test.js
- [ ] T132 [P] 일일 학습 사이클 통합 테스트 in tests/integration/dailyStudy.test.js
- [ ] T133 [P] AI 코칭 시나리오 통합 테스트 in tests/integration/aiCoaching.test.js
- [ ] T134 [P] 커뮤니티 참여 플로우 통합 테스트 in tests/integration/community.test.js
- [ ] T135 [P] 생활 패턴 분석 통합 테스트 in tests/integration/lifePattern.test.js

---

## Phase 3.16: PWA Configuration
- [ ] T136 manifest.json 생성 (PWA 메타데이터, 아이콘, 이름) in frontend/manifest.json
- [ ] T137 service-worker.js 생성 (오프라인 캐싱 전략) in frontend/service-worker.js
- [ ] T138 HTML 페이지에 PWA 메타태그 및 manifest 링크 추가

---

## Phase 3.17: Performance Optimization
- [ ] T139 [P] 이미지 최적화 (WebP 변환, lazy loading)
- [ ] T140 [P] JavaScript 번들 크기 최적화 (모듈별 분리, dynamic import)
- [ ] T141 API 응답 시간 모니터링 및 성능 테스트 (3초 이내 AI 응답, 1초 이내 데이터 조회)

---

## Phase 3.18: Documentation & Polish
- [ ] T142 [P] README.md 작성 (프로젝트 소개, 설치 방법, 실행 방법)
- [ ] T143 [P] API 문서 작성 (Postman Collection 또는 Swagger)
- [ ] T144 [P] 배포 가이드 작성 (Vercel frontend, Railway backend)
- [ ] T145 Quickstart 시나리오 실행 및 검증 (회원가입 → 학습 계획 생성 → 학습 기록 → AI 코칭)

---

## Dependencies

### Phase Dependencies
- Phase 3.2 (Contract Tests) MUST complete before Phase 3.3-3.6 (Backend Implementation)
- Phase 3.3 (Models) before Phase 3.4 (Services)
- Phase 3.4 (Services) before Phase 3.6 (API Routes)
- Phase 3.5 (Middleware) before Phase 3.6 (API Routes)
- Phase 3.6 (Backend APIs) before Phase 3.10 (Frontend API Layer)
- Phase 3.8 (HTML Pages) before Phase 3.13 (Page Logic)
- Phase 3.9 (CSS) can run parallel with Phase 3.10-3.13
- Phase 3.10-3.13 (Frontend) before Phase 3.15 (Integration Tests)

### Specific Task Dependencies
- T029-T039 (Models) before T040-T044 (Services)
- T040-T044 (Services) before T048-T077 (API Routes)
- T045-T047 (Middleware) before T048-T077 (API Routes)
- T080-T094 (HTML Pages) before T116-T129 (Page Logic)
- T101-T105 (API Services) before T116-T129 (Page Logic)
- T106-T110 (Utilities) before T116-T129 (Page Logic)
- T111-T115 (Components) before T116-T129 (Page Logic)

---

## Parallel Execution Examples

### Contract Tests (Phase 3.2)
```
# Launch T009-T028 together (모든 contract 테스트는 독립적):
Task: "Contract test POST /api/v1/auth/signup"
Task: "Contract test POST /api/v1/study-plans"
Task: "Contract test POST /api/v1/ai-coaching/chat"
... (20개 contract tests 동시 실행 가능)
```

### Backend Models (Phase 3.3)
```
# Launch T029-T039 together (11개 모델 파일 독립):
Task: "User 모델 생성 in backend/src/models/User.js"
Task: "StudyPlan 모델 생성 in backend/src/models/StudyPlan.js"
Task: "AICoaching 모델 생성 in backend/src/models/AICoaching.js"
... (11개 모델 동시 생성 가능)
```

### Frontend HTML Pages (Phase 3.8)
```
# Launch T080-T094 together (15개 HTML 파일 독립):
Task: "login.html 생성"
Task: "dashboard.html 생성"
Task: "ai-coach.html 생성"
... (15개 HTML 페이지 동시 생성 가능)
```

### Frontend CSS (Phase 3.9)
```
# Launch T095-T099 together (5개 CSS 파일 독립):
Task: "common.css 생성"
Task: "dashboard.css 생성"
Task: "study.css 생성"
... (5개 CSS 파일 동시 생성 가능)
```

---

## Notes
- **[P] 태그**: 다른 파일에 작업하므로 병렬 실행 가능
- **TDD 엄수**: Contract tests (T009-T028) 완료 후 구현 시작
- **커밋 전략**: 각 task 완료 후 커밋 (예: `test: add auth signup contract test`, `feat: implement auth signup API`)
- **환경변수**: .env 파일은 .gitignore에 추가, .env.example만 커밋

---

## Task Generation Rules
*Applied during main() execution*

1. **From Contracts**:
   - Auth contracts → T009-T011, T048-T050
   - Study Plan contracts → T012-T015, T051-T054
   - Study Record contracts → T016-T018, T055-T058
   - AI Coaching contracts → T019-T021, T059-T061
   - Life Record contracts → T022-T023, T062-T064
   - Focus Session contracts → T024-T025, T065-T067
   - Community contracts → T026-T028, T068-T077

2. **From Data Model**:
   - User entity → T029
   - StudyPlan entity → T030
   - StudyRecord entity → T031
   - LifeRecord entity → T032
   - AICoaching entity → T033
   - FocusSession entity → T034
   - Community entity → T035
   - Post entity → T036
   - Comment entity → T037
   - Achievement entity → T038
   - Ranking entity → T039

3. **From User Stories**:
   - 온보딩 플로우 → T082, T118, T131
   - 일일 학습 사이클 → T084-T086, T120-T122, T132
   - AI 코칭 → T087, T123, T133
   - 커뮤니티 참여 → T090-T093, T126-T128, T134
   - 생활 관리 → T088, T124, T135

---

## Validation Checklist
*GATE: Checked by main() before returning*

- [x] All contracts have corresponding tests
- [x] All entities have model tasks
- [x] All tests come before implementation
- [x] Parallel tasks truly independent
- [x] Each task specifies exact file path
- [x] No task modifies same file as another [P] task
- [x] TDD order enforced (tests → implementation)
- [x] Frontend follows Vanilla JS + HTML structure
- [x] Integration tests cover all user scenarios

---

**Total Tasks**: 145
**Estimated Timeline**: 8-12 weeks (MVP)
**Critical Path**: Contract Tests → Models → Services → APIs → Frontend → Integration Tests
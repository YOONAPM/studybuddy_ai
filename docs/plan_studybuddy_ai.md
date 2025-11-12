# Implementation Plan: StudyBuddy AI - AI 기반 맞춤형 독학 코칭 플랫폼

**Branch**: `001-studybuddy-core` 
**Date**: 2025-11-05 
**Spec**: 재수생/N수생/공시생을 위한 대치동 독재학원 스타일 AI 독학 코칭 플랫폼
**Input**: AI 기반 맞춤형 학습 관리, 실시간 진도 추적, 생활관리, 커뮤니티 기능

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
4. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
5. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file
6. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
7. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
8. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
재수생, N수생, 공시생을 위한 AI 기반 독학 코칭 플랫폼 - 대치동 독재학원의 전문 학습관리를 디지털화하여 개인 맞춤형 학습 계획, 실시간 진도 추적, AI 코칭, 생활 관리, 커뮤니티 기능 제공

## Technical Context
**Language/Version**: JavaScript ES2022, Node.js 18+, HTML5, CSS3  
**Primary Dependencies**: 
- Backend: Express.js (서버), Mongoose (MongoDB ODM), Google Gemini API (AI 코칭)
- Frontend: Vanilla JavaScript, HTML5, CSS3 (Vibe Coding 스타일)
- UI Library: Chart.js (차트 시각화 - CDN)
- Auth: JWT (인증), bcrypt (비밀번호 암호화)

**Storage**: 
- MongoDB (사용자 데이터, 학습 기록, 커뮤니티 데이터)
- LocalStorage (클라이언트 임시 데이터, 오프라인 지원)
- SessionStorage (세션 관리)

**Testing**: Jest (단위 테스트), Supertest (API 테스트), Playwright (E2E 테스트)

**Target Platform**: 
- 웹 브라우저 (Chrome, Safari, Firefox - 최신 2개 버전)
- 모바일 PWA (iOS Safari 14+, Android Chrome 90+)

**Project Type**: web (frontend + backend)

**Performance Goals**: 
- AI 응답 시간 3초 이내
- 페이지 로딩 1초 이내
- 학습 기록 저장 500ms 이내
- 동시 접속자 10,000명 지원

**Constraints**: 
- 개인정보 보호법 준수 (암호화 저장)
- GDPR 호환 데이터 정책
- 모바일 4G 환경 최적화
- 오프라인 학습 기록 지원 (PWA)

**Scale/Scope**: 
- MVP: 학습 계획, 진도 추적, AI 코칭, 기본 커뮤니티
- Phase 2: 집중도 모니터링, 생활 관리, 고급 분석
- Phase 3: AI 튜터 (문제 풀이 설명), 화상 스터디

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Simplicity**:
- Projects: 2개 (frontend, backend) - 웹 애플리케이션 표준 구조
- Using framework directly? ✅ React, Express.js 직접 사용, 불필요한 추상화 없음
- Single data model? ✅ 학습 중심 모델 (User → StudyPlan → StudyRecord), 커뮤니티는 독립 모듈
- Avoiding patterns? ✅ Repository 패턴 없이 Mongoose 직접 사용, Service 레이어만 유지

**Architecture**:
- EVERY feature as library? ✅ 핵심 기능 모듈화
  - study-planner (학습 계획 생성)
  - ai-coach (Gemini API 연동)
  - progress-tracker (진도 추적)
  - life-manager (생활 관리)
  - community-service (커뮤니티)
- Libraries listed? ✅ 상기 5개 핵심 라이브러리
- CLI per library? ✅ 각 모듈별 테스트/디버그 스크립트 제공
- Library docs: 각 모듈별 README.md에 API 문서화

**Testing (NON-NEGOTIABLE)**:
- RED-GREEN-Refactor cycle enforced? ✅ 테스트 먼저, 실패 확인 후 구현
- Git commits show tests before implementation? ✅ 커밋 메시지로 TDD 순서 추적
- Order: 
  1. User 모델 테스트 → 구현
  2. StudyPlan 생성 API 테스트 → 구현
  3. Gemini AI 연동 테스트 → 구현
  4. 진도 추적 로직 테스트 → 구현
  5. 커뮤니티 API 테스트 → 구현
- Real dependencies used? ✅ 실제 MongoDB, 실제 Gemini API (테스트 환경)
- Integration tests for: 새 기능, API 변경, AI 응답 로직, 데이터베이스 쿼리

**Observability**:
- Structured logging included? ✅ Winston (서버 로그), 사용자 행동 로그, AI 응답 로그
- Frontend logs → backend? ✅ 클라이언트 에러를 /api/logs 엔드포인트로 전송
- Error context sufficient? ✅ 사용자ID, 타임스탬프, 요청 경로, 에러 스택 포함

**Versioning**:
- Version number assigned? v1.0.0 (MAJOR.MINOR.PATCH)
- BUILD increments on every change? ✅ 모든 PR 머지마다 PATCH 증가
- Breaking changes handled? API 버전 관리 (/api/v1/), 클라이언트 호환성 유지

## Project Structure

### Documentation (this feature)
```
specs/001-studybuddy-core/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
backend/
├── src/
│   ├── models/
│   │   ├── User.js
│   │   ├── StudyPlan.js
│   │   ├── StudyRecord.js
│   │   ├── LifeRecord.js
│   │   ├── AICoaching.js
│   │   ├── FocusSession.js
│   │   ├── Community.js
│   │   ├── Post.js
│   │   ├── Comment.js
│   │   ├── Achievement.js
│   │   └── Ranking.js
│   ├── services/
│   │   ├── studyPlannerService.js    # 학습 계획 생성 로직
│   │   ├── aiCoachService.js         # Gemini API 연동
│   │   ├── progressTrackerService.js # 진도 추적 및 분석
│   │   ├── lifeManagerService.js     # 생활 관리 로직
│   │   └── communityService.js       # 커뮤니티 기능
│   ├── routes/
│   │   ├── auth.js                   # 인증 API
│   │   ├── studyPlan.js              # 학습 계획 API
│   │   ├── studyRecord.js            # 학습 기록 API
│   │   ├── aiCoaching.js             # AI 코칭 API
│   │   ├── lifeRecord.js             # 생활 기록 API
│   │   ├── focus.js                  # 집중도 API
│   │   ├── community.js              # 커뮤니티 API
│   │   └── achievement.js            # 성취/랭킹 API
│   ├── middleware/
│   │   ├── auth.js                   # JWT 인증
│   │   ├── errorHandler.js           # 에러 핸들링
│   │   └── logger.js                 # 로깅 미들웨어
│   ├── utils/
│   │   ├── validators.js             # 입력 검증
│   │   └── dateHelper.js             # 날짜 유틸리티
│   └── server.js
├── tests/
│   ├── unit/
│   │   ├── studyPlanner.test.js
│   │   ├── aiCoach.test.js
│   │   ├── progressTracker.test.js
│   │   └── lifeManager.test.js
│   ├── integration/
│   │   ├── auth.test.js
│   │   ├── studyPlan.test.js
│   │   ├── studyRecord.test.js
│   │   ├── aiCoaching.test.js
│   │   └── community.test.js
│   └── contract/
│       ├── auth-contract.test.js
│       ├── studyPlan-contract.test.js
│       └── aiCoaching-contract.test.js
└── package.json

frontend/
├── index.html                        # 메인 페이지 (랜딩)
├── login.html                        # 로그인 페이지
├── signup.html                       # 회원가입 페이지
├── onboarding.html                   # 초기 설정 페이지
├── dashboard.html                    # 대시보드 (메인 화면)
├── study-planner.html                # 학습 계획 생성
├── study-record.html                 # 학습 기록 입력
├── progress.html                     # 진도 현황
├── ai-coach.html                     # AI 코칭 채팅
├── life-record.html                  # 생활 기록
├── focus-timer.html                  # 집중 타이머
├── community.html                    # 커뮤니티 메인
├── community-detail.html             # 커뮤니티 상세
├── post-detail.html                  # 게시글 상세
├── post-create.html                  # 게시글 작성
├── profile.html                      # 프로필
├── css/
│   ├── common.css                    # 공통 스타일
│   ├── components.css                # 재사용 컴포넌트 스타일
│   ├── dashboard.css
│   ├── study.css
│   ├── community.css
│   └── responsive.css                # 모바일 반응형
├── js/
│   ├── config.js                     # API URL, 상수 설정
│   ├── api/
│   │   ├── authAPI.js                # 인증 API 호출
│   │   ├── studyAPI.js               # 학습 API 호출
│   │   ├── aiAPI.js                  # AI 코칭 API 호출
│   │   ├── lifeAPI.js                # 생활 기록 API 호출
│   │   └── communityAPI.js           # 커뮤니티 API 호출
│   ├── utils/
│   │   ├── auth.js                   # JWT 토큰 관리
│   │   ├── storage.js                # LocalStorage 헬퍼
│   │   ├── dateHelper.js             # 날짜 포맷팅
│   │   ├── validator.js              # 폼 검증
│   │   └── chartHelper.js            # Chart.js 헬퍼
│   ├── components/
│   │   ├── header.js                 # 공통 헤더
│   │   ├── sidebar.js                # 공통 사이드바
│   │   ├── loading.js                # 로딩 컴포넌트
│   │   ├── modal.js                  # 모달 컴포넌트
│   │   └── toast.js                  # 토스트 알림
│   ├── pages/
│   │   ├── login.js                  # 로그인 로직
│   │   ├── signup.js                 # 회원가입 로직
│   │   ├── onboarding.js             # 온보딩 로직
│   │   ├── dashboard.js              # 대시보드 로직
│   │   ├── studyPlanner.js           # 학습 계획 로직
│   │   ├── studyRecord.js            # 학습 기록 로직
│   │   ├── progress.js               # 진도 현황 로직
│   │   ├── aiCoach.js                # AI 코칭 로직
│   │   ├── lifeRecord.js             # 생활 기록 로직
│   │   ├── focusTimer.js             # 집중 타이머 로직
│   │   ├── community.js              # 커뮤니티 로직
│   │   ├── postDetail.js             # 게시글 상세 로직
│   │   ├── postCreate.js             # 게시글 작성 로직
│   │   └── profile.js                # 프로필 로직
│   └── app.js                        # 앱 초기화, 라우팅
├── assets/
│   ├── icons/                        # 아이콘 이미지
│   ├── images/                       # 일러스트, 배경
│   └── fonts/                        # 웹폰트
├── manifest.json                     # PWA 설정
└── service-worker.js                 # 오프라인 지원
```

**Structure Decision**: Option 2 (Web application) - Vanilla JS frontend + Express.js backend, Vibe Coding 스타일

## Phase 0: Outline & Research

### Research Tasks

1. **AI 학습 계획 생성 알고리즘 조사**
   - Decision needed: Gemini API를 통한 학습 계획 생성 vs. 규칙 기반 알고리즘 vs. 하이브리드
   - Research: 교육 전문가 입력 기반 프롬프트 엔지니어링 vs. 파인튜닝
   - Rationale: 재수생/공시생의 실제 학습 패턴 반영 필요

2. **실시간 진도 추적 및 집중도 모니터링 방식**
   - Decision needed: 브라우저 포커스 추적 vs. 사용자 체크인 vs. 하이브리드
   - Research: PWA background task 지원 범위, iOS Safari 제약사항
   - Rationale: 실제 학습 시간과 휴식 시간 정확히 구분 필요

3. **MongoDB vs. PostgreSQL 선택**
   - Decision needed: NoSQL(유연한 스키마) vs. SQL(관계형 데이터)
   - Research: 학습 기록의 시계열 데이터 처리, 커뮤니티 데이터 쿼리 성능
   - Alternatives: MongoDB (스키마 유연), PostgreSQL (복잡한 쿼리), 하이브리드 (MongoDB + TimescaleDB)
   - Rationale: 빠른 MVP 개발과 향후 확장성 고려

4. **Gemini API vs. ChatGPT API vs. Claude API**
   - Decision needed: AI 코칭 응답 품질, 한국어 지원, 비용, API 안정성
   - Research: 교육/코칭 도메인에서의 각 모델 성능 비교
   - Alternatives: Gemini (무료 티어), ChatGPT (안정성), Claude (긴 컨텍스트)
   - Rationale: 한국어 교육 맥락 이해도와 비용 효율성

5. **Redis 세션 관리 vs. JWT only**
   - Decision needed: 서버 세션 vs. stateless 인증
   - Research: 동시 접속자 10,000명 처리, 세션 갱신 전략
   - Rationale: 실시간 랭킹 캐싱과 세션 관리 동시 해결

6. **차트 라이브러리 선택 (Chart.js vs. Google Charts vs. D3.js)**
   - Decision needed: 학습 진도 시각화 최적 도구
   - Research: Vanilla JS 통합, CDN 방식, 커스터마이징 유연성, 성능
   - Alternatives: Chart.js (경량, CDN), Google Charts (무료), D3.js (고급 커스터마이징)
   - Rationale: 일별/주별/월별 진도 차트, 과목별 시간 분포 등 복잡한 시각화

7. **PWA 오프라인 전략**
   - Decision needed: 학습 기록 로컬 저장 방식 (IndexedDB vs. LocalStorage)
   - Research: 오프라인 학습 기록 → 온라인 동기화 충돌 해결
   - Rationale: 독서실/도서관에서 네트워크 불안정 시나리오 대비

8. **커뮤니티 실시간 업데이트 (WebSocket vs. Polling vs. SSE)**
   - Decision needed: 랭킹, 새 게시글 알림 방식
   - Research: 10,000명 동시 접속 시 서버 부하, 모바일 배터리 소모
   - Alternatives: WebSocket (양방향), Polling (간단), SSE (서버→클라이언트)
   - Rationale: 실시간성 vs. 인프라 비용 균형

**Output**: research.md with all decisions documented

## Phase 1: Design & Contracts

### Data Model Entities (from spec.md)

**Priority 1 (MVP Core)**:
1. User - 사용자 정보, 목표, 설정
2. StudyPlan - 학습 계획 (일일/주간/월간)
3. StudyRecord - 과목별 학습 기록
4. AICoaching - AI 코칭 세션 기록

**Priority 2 (MVP Extended)**:
5. LifeRecord - 생활 패턴 기록
6. FocusSession - 집중도 세션
7. Community - 스터디 그룹
8. Post - 커뮤니티 게시글
9. Comment - 댓글

**Priority 3 (Post-MVP)**:
10. Achievement - 성취 배지
11. Ranking - 주간 랭킹

### API Contracts (REST)

**Auth APIs**:
- POST /api/v1/auth/signup - 회원가입
- POST /api/v1/auth/login - 로그인
- POST /api/v1/auth/logout - 로그아웃
- GET /api/v1/auth/me - 현재 사용자 정보

**Study Plan APIs**:
- POST /api/v1/study-plans - 학습 계획 생성 (AI 기반)
- GET /api/v1/study-plans/:id - 학습 계획 조회
- PUT /api/v1/study-plans/:id - 학습 계획 수정
- GET /api/v1/study-plans/:id/progress - 진도율 조회

**Study Record APIs**:
- POST /api/v1/study-records - 학습 기록 생성
- GET /api/v1/study-records - 학습 기록 목록 (필터: 날짜, 과목)
- PUT /api/v1/study-records/:id - 학습 기록 수정
- DELETE /api/v1/study-records/:id - 학습 기록 삭제
- GET /api/v1/study-records/analytics - 학습 분석 데이터

**AI Coaching APIs**:
- POST /api/v1/ai-coaching/chat - AI 코칭 메시지 전송
- GET /api/v1/ai-coaching/history - 코칭 히스토리
- POST /api/v1/ai-coaching/motivation - 동기부여 메시지 생성

**Life Record APIs**:
- POST /api/v1/life-records - 생활 기록 생성
- GET /api/v1/life-records - 생활 기록 조회
- GET /api/v1/life-records/analysis - 생활 패턴 분석

**Focus Session APIs**:
- POST /api/v1/focus-sessions - 집중 세션 시작
- PUT /api/v1/focus-sessions/:id - 집중 세션 종료/체크인
- GET /api/v1/focus-sessions/report - 집중도 리포트

**Community APIs**:
- GET /api/v1/communities - 커뮤니티 목록
- GET /api/v1/communities/:id - 커뮤니티 상세
- POST /api/v1/communities/:id/join - 커뮤니티 참여
- GET /api/v1/communities/:id/posts - 게시글 목록
- POST /api/v1/communities/:id/posts - 게시글 작성
- GET /api/v1/posts/:id - 게시글 상세
- POST /api/v1/posts/:id/comments - 댓글 작성
- GET /api/v1/communities/:id/ranking - 랭킹 조회

**Achievement APIs**:
- GET /api/v1/achievements - 내 배지 목록
- GET /api/v1/achievements/available - 획득 가능 배지

### Contract Tests Structure
```
tests/contract/
├── auth-contract.test.js        # 인증 API 스키마 검증
├── studyPlan-contract.test.js   # 학습 계획 API 스키마 검증
├── studyRecord-contract.test.js # 학습 기록 API 스키마 검증
├── aiCoaching-contract.test.js  # AI 코칭 API 스키마 검증
├── life-contract.test.js        # 생활 기록 API 스키마 검증
├── focus-contract.test.js       # 집중도 API 스키마 검증
└── community-contract.test.js   # 커뮤니티 API 스키마 검증
```

### Integration Test Scenarios (from user stories)

1. **신규 사용자 온보딩 플로우**
   - 회원가입 → 목표 설정 → AI 학습 계획 생성 → 첫 학습 기록

2. **일일 학습 사이클**
   - 로그인 → 오늘의 계획 확인 → 학습 시작 (타이머) → 학습 기록 → AI 피드백

3. **슬럼프 극복 시나리오**
   - 진도 지연 감지 → AI 코칭 메시지 → 사용자 응답 → 계획 조정 제안

4. **커뮤니티 참여 플로우**
   - 그룹 참여 → 진도 공유 게시글 작성 → 다른 사용자 댓글 → 랭킹 확인

5. **생활 패턴 개선**
   - 수면/식사 기록 → AI 분석 → 컨디션 저하 경고 → 개선 방안 제시

### Quickstart Test Scenario
```
1. 회원가입 (POST /api/v1/auth/signup)
2. 로그인 (POST /api/v1/auth/login)
3. 학습 계획 생성 (POST /api/v1/study-plans)
   - 입력: 목표(수능), 현재 성적, 학습 가능 시간
   - 검증: AI가 과목별 일일 학습량 제시
4. 오늘의 학습 기록 생성 (POST /api/v1/study-records)
   - 입력: 수학 2시간 학습
   - 검증: 진도율 계산
5. AI 코칭 요청 (POST /api/v1/ai-coaching/chat)
   - 입력: "수학이 너무 어려워요"
   - 검증: 맞춤형 조언 응답
6. 진도 현황 조회 (GET /api/v1/study-plans/:id/progress)
   - 검증: 계획 대비 실제 진도율 표시
```

### Agent File Update
- Run update-agent-context script for Claude Code
- Add: React 18, Express.js, Gemini API, MongoDB
- Preserve: Manual additions between markers
- Keep under 150 lines

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, CLAUDE.md

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
1. Load /templates/tasks-template.md
2. Priority 1 (MVP Core): User, StudyPlan, StudyRecord, AICoaching
3. Priority 2 (MVP Extended): LifeRecord, FocusSession, Community, Post, Comment
4. Priority 3 (Post-MVP): Achievement, Ranking
5. Each contract → contract test task [P]
6. Each entity → model + API + service task
7. Frontend components for each feature

**Ordering Strategy**:
1. TDD 순서: Contract tests → Model tests → API tests → Implementation
2. Dependency 순서: User → StudyPlan → StudyRecord → AICoaching
3. Backend 먼저, Frontend 나중 (API 안정화 후 UI 개발)
4. 독립 파일 작업은 [P]로 병렬 처리

**Task Categories**:
- Setup (5-7 tasks): 프로젝트 초기화, 환경 설정, DB 연결
- Contract Tests (10-12 tasks): 모든 API 스키마 검증 [P]
- Models (11 tasks): 각 엔티티 모델 생성 [P]
- Services (5 tasks): 핵심 비즈니스 로직 모듈
- APIs (10 tasks): Express 라우트 및 컨트롤러
- Frontend HTML (15 tasks): HTML 페이지 구조 생성 [P]
- Frontend JS (20-25 tasks): Vanilla JS 로직 구현
- Frontend CSS (5-7 tasks): 스타일링 및 반응형
- Integration (5-7 tasks): 통합 테스트, E2E 시나리오
- Polish (5-10 tasks): 성능 최적화, PWA 설정, 문서화

**Estimated Output**: 70-85개 번호순 작업 목록 (MVP 기준)

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |

*No violations - architecture follows constitution principles*

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [ ] Phase 0: Research complete (/plan command)
- [ ] Phase 1: Design complete (/plan command)
- [ ] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [ ] Post-Design Constitution Check: PENDING
- [ ] All NEEDS CLARIFICATION resolved: PENDING (research.md)
- [x] Complexity deviations documented: N/A

## Development Workflow Notes

### Environment Variables (.env)
```
# Backend
PORT=5000
MONGODB_URI=mongodb://localhost:27017/studybuddy
JWT_SECRET=<generated-secret>
GEMINI_API_KEY=<your-key>

# Frontend (config.js)
API_URL=http://localhost:5000/api/v1
```

### Git Workflow
1. Feature branch: `feature/001-user-auth`
2. Test commit: `test: add user authentication contract tests`
3. Implementation commit: `feat: implement user authentication API`
4. Always: Tests → Implementation → Integration Test

### Deployment Strategy
- Development: Local (Express.js + Live Server)
- Staging: Vercel (static frontend) + Backend 별도 배포
- Production: Vercel (frontend) + Railway/Render (backend)

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*
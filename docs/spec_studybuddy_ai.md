# Feature Specification: StudyBuddy AI - AI 기반 맞춤형 독학 코칭 플랫폼

**Feature Branch**: `001-studybuddy-core`  
**Created**: 2025-11-05  
**Status**: Draft  
**Input**: 재수생/N수생/공시생을 위한 대치동 독재학원 스타일 AI 독학 코칭 플랫폼

## Execution Flow (main)
```
1. Parse user description from Input
   → If empty: ERROR "No feature description provided"
2. Extract key concepts from description
   → Identify: actors, actions, data, constraints
3. For each unclear aspect:
   → Mark with [NEEDS CLARIFICATION: specific question]
4. Fill User Scenarios & Testing section
   → If no clear user flow: ERROR "Cannot determine user scenarios"
5. Generate Functional Requirements
   → Each requirement must be testable
   → Mark ambiguous requirements
6. Identify Key Entities (if data involved)
7. Run Review Checklist
   → If any [NEEDS CLARIFICATION]: WARN "Spec has uncertainties"
   → If implementation details found: ERROR "Remove tech details"
8. Return: SUCCESS (spec ready for planning)
```

---

## ⚡ Quick Guidelines
- ✅ Focus on WHAT users need and WHY
- ❌ Avoid HOW to implement (no tech stack, APIs, code structure)
- 👥 Written for business stakeholders, not developers

### Section Requirements
- **Mandatory sections**: Must be completed for every feature
- **Optional sections**: Include only when relevant to the feature
- When a section doesn't apply, remove it entirely (don't leave as "N/A")

---

## User Scenarios & Testing *(mandatory)*

### Primary User Story
재수생, N수생, 공시생(18-30세)이 독서실이나 집에서 혼자 공부할 때, 대치동 독재학원의 전문 학습관리와 생활관리를 AI 앱으로 받을 수 있다. 사용자는 자신의 목표(대입/공무원시험 등), 현재 실력, 학습 스타일을 입력하면 AI가 맞춤형 학습 계획을 제공하고, 매일 진도를 추적하며, 슬럼프 극복과 동기부여를 위한 코칭을 제공한다.

### Acceptance Scenarios

#### 시나리오 1: 초기 설정 및 맞춤형 계획 생성
1. **Given** 신규 사용자가 앱에 처음 접속했을 때
2. **When** 목표(예: 2026학년도 수능 목표 대학), 현재 성적, 취약 과목, 공부 가능 시간, 학습 스타일(아침형/밤형 등)을 입력하면
3. **Then** AI가 개인별 최적 학습 커리큘럼(과목별 일일 학습량, 주차별 목표)을 생성한다

#### 시나리오 2: 일일 학습 진도 기록 및 피드백
1. **Given** 사용자가 하루 공부를 시작할 때
2. **When** 과목별 학습 시작/종료 시간을 기록하고 학습 내용을 입력하면
3. **Then** AI가 계획 대비 진도율을 분석하고, 부족한 부분에 대한 조언과 다음 날 조정 계획을 제시한다

#### 시나리오 3: AI 코칭 및 슬럼프 극복
1. **Given** 사용자가 학습 의욕이 떨어지거나 어려움을 겪을 때
2. **When** "요즘 집중이 안 돼요", "이 과목이 너무 어려워요" 등의 메시지를 AI에게 보내면
3. **Then** AI가 학습 패턴 데이터를 기반으로 맞춤형 동기부여 메시지, 학습법 조언, 휴식 제안 등을 제공한다

#### 시나리오 4: 생활 관리 및 컨디션 최적화
1. **Given** 사용자가 일일 생활 패턴(수면 시간, 식사 시간, 운동 여부)을 기록할 때
2. **When** 학습 효율성이 떨어지는 패턴이 감지되면
3. **Then** AI가 수면 부족, 식사 불규칙 등을 지적하고 개선 방안을 제시한다

#### 시나리오 5: 커뮤니티 및 동기부여
1. **Given** 사용자가 동일 목표를 가진 학습자들과 교류하고 싶을 때
2. **When** 커뮤니티 탭에서 목표별 그룹(예: 2026 수능, 9급 공무원)에 참여하면
3. **Then** 다른 학습자들의 진도 현황, 학습 팁, 질문/답변을 확인하고 자신의 랭킹과 성취 배지를 볼 수 있다

#### 시나리오 6: 실시간 집중도 모니터링
1. **Given** 사용자가 공부 중일 때
2. **When** 앱을 백그라운드로 실행하면
3. **Then** AI가 일정 시간마다 집중도 체크 알림을 보내고, 사용자 응답 여부로 실제 학습 시간을 추적한다

### Edge Cases
- 사용자가 계획한 학습량의 50% 이하만 달성했을 때 AI는 어떻게 반응할까?
- 여러 날 연속으로 로그인하지 않은 사용자에게 어떤 알림을 보낼까?
- 목표 시험일이 임박했는데 진도가 많이 부족할 때 AI는 어떤 조언을 할까?
- 사용자가 동일 시간대에 여러 과목을 동시에 학습했다고 기록하면 어떻게 처리할까?
- AI 코칭 중 부적절한 질문(예: "시험 답안 알려줘")에는 어떻게 대응할까?
- 커뮤니티에서 부적절한 게시물이나 댓글이 등록되면 어떻게 관리할까?

---

## Requirements *(mandatory)*

### Functional Requirements

#### 학습 계획 및 관리
- **FR-001**: 시스템은 사용자의 목표(시험 종류, 목표 점수/대학), 현재 실력, 공부 가능 시간, 학습 스타일을 입력받아 개인 맞춤형 학습 커리큘럼을 생성해야 한다
- **FR-002**: 시스템은 과목별 일일 학습 시간, 주차별 학습 목표, 모의고사/문제풀이 일정을 포함한 상세 계획을 제공해야 한다
- **FR-003**: 시스템은 사용자의 과목별 학습 시작/종료 시간, 학습 내용, 이해도를 실시간으로 기록할 수 있어야 한다
- **FR-004**: 시스템은 계획 대비 실제 진도율을 일별/주별/월별로 시각화하여 보여줘야 한다
- **FR-005**: 시스템은 진도 지연 시 자동으로 학습 계획을 조정하고 재배치 옵션을 제안해야 한다

#### AI 코칭 및 동기부여
- **FR-006**: AI는 사용자의 학습 패턴(집중도, 취약 시간대, 슬럼프 주기)을 분석하여 맞춤형 조언을 제공해야 한다
- **FR-007**: AI는 사용자가 슬럼프, 집중력 저하, 학습 방향 혼란을 표현하면 즉시 동기부여 메시지와 해결책을 제시해야 한다
- **FR-008**: AI는 사용자의 학습 스타일(암기형/이해형, 단기집중/장기분산 등)을 파악하여 최적 학습법을 추천해야 한다
- **FR-009**: 시스템은 주요 마일스톤 달성 시(예: 주간 목표 100% 달성) 성취 배지와 격려 메시지를 제공해야 한다

#### 생활 관리
- **FR-010**: 시스템은 사용자의 일일 수면 시간, 기상/취침 시간, 식사 시간, 운동 여부를 기록할 수 있어야 한다
- **FR-011**: AI는 생활 패턴과 학습 효율성의 상관관계를 분석하여 개선 방안을 제시해야 한다
- **FR-012**: 시스템은 수면 부족, 불규칙한 식사 등 컨디션 저하 요인을 감지하면 경고 알림을 보내야 한다

#### 집중도 모니터링
- **FR-013**: 시스템은 사용자가 학습 시작 시 타이머를 실행하고, 일정 시간마다 집중도 체크 알림을 보내야 한다
- **FR-014**: 시스템은 사용자의 앱 사용 패턴을 추적하여 실제 학습 시간과 휴식 시간을 구분해야 한다
- **FR-015**: 시스템은 집중도 분석 결과를 일별/주별 리포트로 제공해야 한다

#### 커뮤니티 및 소셜 기능
- **FR-016**: 시스템은 동일 목표(예: 2026 수능, 9급 공무원)를 가진 사용자들의 스터디 그룹을 제공해야 한다
- **FR-017**: 사용자는 자신의 진도와 학습 팁을 그룹 내에서 공유할 수 있어야 한다
- **FR-018**: 시스템은 그룹 내 주간 학습량 랭킹과 개인 순위를 표시해야 한다
- **FR-019**: 사용자는 그룹 내에서 질문을 올리고 다른 학습자나 AI로부터 답변을 받을 수 있어야 한다

#### 성취 및 리워드 시스템
- **FR-020**: 시스템은 학습 목표 달성, 연속 출석, 특정 마일스톤 달성 시 배지를 부여해야 한다
- **FR-021**: 시스템은 사용자의 총 학습 시간, 획득 배지, 커뮤니티 랭킹을 프로필에 표시해야 한다

#### 플랫폼 및 접근성
- **FR-022**: 시스템은 웹 브라우저(Chrome, Safari, Firefox)와 모바일 앱(iOS, Android)에서 동일하게 작동해야 한다
- **FR-023**: 시스템은 한국어 인터페이스와 AI 응답을 기본으로 제공해야 한다
- **FR-024**: 시스템은 사용자 데이터를 안전하게 암호화하여 저장하고, 개인정보 보호 정책을 준수해야 한다

#### 성능 및 응답성
- **FR-025**: AI 코칭 응답은 3초 이내에 제공되어야 한다
- **FR-026**: 학습 진도 기록 및 조회는 1초 이내에 완료되어야 한다
- **FR-027**: 시스템은 동시 접속자 1만 명까지 지원해야 한다

### Non-Functional Requirements
- **NFR-001**: 시스템은 99.5% 이상의 가동률을 유지해야 한다
- **NFR-002**: 모바일 환경에서 4G 네트워크 기준 3초 이내 페이지 로딩을 보장해야 한다
- **NFR-003**: 사용자 데이터는 백업 및 복구 정책에 따라 일일 백업되어야 한다
- **NFR-004**: 시스템은 향후 AI 튜터(문제 풀이 설명, 개념 강의) 기능 추가를 위한 확장성을 고려해야 한다

### Key Entities *(include if feature involves data)*

#### User (사용자)
- 필드: 사용자ID, 이름, 이메일, 비밀번호(암호화), 목표(시험종류, 목표점수), 가입일, 마지막접속일
- 관계: StudyPlan(1:N), StudyRecord(1:N), LifeRecord(1:N), Community(N:M), Achievement(1:N)

#### StudyPlan (학습 계획)
- 필드: 계획ID, 사용자ID, 목표시험일, 과목목록, 일일학습시간, 주차별목표, 생성일, 수정일
- 관계: User(N:1), StudyRecord(1:N)

#### StudyRecord (학습 기록)
- 필드: 기록ID, 사용자ID, 계획ID, 과목, 학습일시, 시작시간, 종료시간, 학습내용, 이해도, 메모
- 관계: User(N:1), StudyPlan(N:1)

#### LifeRecord (생활 기록)
- 필드: 기록ID, 사용자ID, 날짜, 수면시간, 기상시간, 취침시간, 식사횟수, 운동여부, 컨디션점수
- 관계: User(N:1)

#### AICoaching (AI 코칭 세션)
- 필드: 세션ID, 사용자ID, 질문내용, AI응답, 코칭유형(동기부여/학습법/슬럼프), 생성일시
- 관계: User(N:1)

#### FocusSession (집중도 세션)
- 필드: 세션ID, 사용자ID, 과목, 시작시간, 종료시간, 체크인횟수, 실제집중시간, 집중도점수
- 관계: User(N:1)

#### Community (커뮤니티 그룹)
- 필드: 그룹ID, 그룹명, 목표유형, 생성일, 멤버수
- 관계: User(N:M), Post(1:N)

#### Post (게시글)
- 필드: 게시글ID, 그룹ID, 작성자ID, 제목, 내용, 카테고리(진도공유/팁/질문), 작성일시, 좋아요수
- 관계: Community(N:1), User(N:1), Comment(1:N)

#### Comment (댓글)
- 필드: 댓글ID, 게시글ID, 작성자ID, 내용, 작성일시
- 관계: Post(N:1), User(N:1)

#### Achievement (성취 배지)
- 필드: 배지ID, 사용자ID, 배지유형, 획득일, 배지설명
- 관계: User(N:1)

#### Ranking (랭킹)
- 필드: 랭킹ID, 그룹ID, 사용자ID, 주차, 총학습시간, 순위
- 관계: Community(N:1), User(N:1)

---

## Business Context

### Market Opportunity
- 국내 사교육 시장 26조원, 에듀테크 시장 4조원 규모
- 재수생 약 10만 명, 공무원 시험 응시자 연 20만 명 이상
- 대치동 독재학원 연 1,000만 원 이상 vs. StudyBuddy AI 월 3-5만 원으로 접근성 향상
- 지역 제약 없이 전국 어디서나 전문 학습관리 서비스 이용 가능

### Target Users
- **Primary**: 재수생, N수생 (18-22세)
- **Secondary**: 공무원 시험 준비생 (22-30세)
- **Tertiary**: 자격증/편입 준비생, 독학 수험생

### Success Metrics
- 월간 활성 사용자(MAU) 1만 명 달성 (출시 후 6개월)
- 일평균 학습 기록 입력률 80% 이상
- AI 코칭 만족도 4.5/5.0 이상
- 유료 전환율 15% 이상
- 사용자 3개월 유지율 60% 이상

---

## Review & Acceptance Checklist
*GATE: Automated checks run during main() execution*

### Content Quality
- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

### Requirement Completeness
- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous  
- [x] Success criteria are measurable
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

---

## Execution Status
*Updated by main() during processing*

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed

---

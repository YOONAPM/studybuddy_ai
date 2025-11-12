# StudyBuddy AI - 빠른 시작 가이드

5분 안에 StudyBuddy AI를 로컬에서 실행하는 방법입니다.

---

## 📋 사전 요구사항

- **Node.js** 18 이상
- **MongoDB** (로컬 또는 Atlas)
- **Google Gemini API 키** (선택사항 - 없어도 동작)

---

## 🚀 빠른 설치

### 1. MongoDB 실행

**로컬 MongoDB:**
```bash
mongod
```

**또는 MongoDB Atlas 사용:**
- https://www.mongodb.com/cloud/atlas
- 무료 클러스터 생성
- Connection String 복사

### 2. Backend 설정

```bash
# backend 폴더로 이동
cd backend

# 패키지 설치
npm install

# .env 파일 생성
cp .env.example .env
```

**.env 파일 편집:**
```env
PORT=5000
NODE_ENV=development

# MongoDB 설정
MONGODB_URI=mongodb://localhost:27017/studybuddy_ai
# 또는 Atlas: mongodb+srv://username:password@cluster.mongodb.net/studybuddy_ai

# JWT 설정
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Google Gemini API (선택사항)
GEMINI_API_KEY=your-gemini-api-key-here
# 없으면 기본 계획이 제공됩니다

# CORS 설정
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000
```

**서버 시작:**
```bash
npm run dev
```

서버가 http://localhost:5000 에서 실행됩니다.

### 3. Frontend 설정

**새 터미널을 열고:**
```bash
# frontend 폴더로 이동
cd frontend

# HTTP 서버 시작 (옵션 1: Python)
python -m http.server 8000

# 또는 (옵션 2: Node.js)
npx http-server -p 8000
```

브라우저에서 http://localhost:8000 접속

---

## ✅ 동작 확인

### Backend API 테스트

**Health Check:**
```bash
curl http://localhost:5000/health
```

**응답:**
```json
{
  "status": "OK",
  "timestamp": "2025-11-10T...",
  "uptime": 123.456
}
```

### Frontend 접속

1. http://localhost:8000 접속
2. 회원가입 페이지로 이동
3. 테스트 계정 생성:
   - Email: test@example.com
   - Password: password123
   - Name: 테스트 사용자

4. 로그인 후 대시보드 확인

---

## 🧪 테스트 실행

```bash
cd backend
npm test
```

**예상 결과:**
```
Test Suites: 5 passed, 5 total
Tests:       69 passed, 69 total
```

---

## 🎯 주요 기능 사용해보기

### 1. AI 학습 계획 생성

1. 로그인 후 "학습 계획 생성하기" 클릭
2. 4단계 온보딩 진행:
   - Step 1: 목표 설정 (예: 수능, 목표대학)
   - Step 2: 현재 수준 입력 (선택사항)
   - Step 3: 학습 환경 설정 (하루 10시간)
   - Step 4: AI 생성 중...

3. 대시보드에서 맞춤 학습 계획 확인

### 2. 학습 기록 작성

1. 메뉴에서 "학습 기록" 선택
2. 과목, 시작/종료 시간, 학습 내용 입력
3. 이해도 별점 선택 (1-5)
4. 저장 → 통계 자동 업데이트

### 3. 뽀모도로 타이머

1. 메뉴에서 "집중 모드" 선택
2. 과목 선택
3. 프리셋 선택 (25분, 5분, 15분, 50분)
4. 시작 → 타이머 작동
5. 완료 시 브라우저 알림

### 4. AI 코칭

1. 메뉴에서 "AI 코칭" 선택
2. AI에게 질문하기:
   - "수학 공부를 어떻게 하면 좋을까요?"
3. 동기부여 받기 클릭
4. 과목별 학습 전략 받기
5. 진도 분석하기

---

## 🔧 문제 해결

### MongoDB 연결 실패

**에러:**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**해결:**
```bash
# MongoDB 실행 확인
mongod

# 또는 서비스 시작 (Linux/Mac)
sudo service mongodb start

# Windows
net start MongoDB
```

### Frontend CORS 에러

**에러:**
```
Access to fetch at 'http://localhost:5000' from origin 'null' has been blocked
```

**해결:**
- file:// 프로토콜 대신 HTTP 서버 사용
- Python, Node.js http-server, 또는 VS Code Live Server 사용

### Gemini API 키 없음

**증상:**
- AI 계획 생성 시 로그에 에러
- 하지만 기본 계획은 정상 생성됨

**해결:**
- .env 파일에 GEMINI_API_KEY 추가
- 또는 무시 (기본 계획으로도 충분히 사용 가능)

---

## 📱 다음 단계

### 개발 계속하기

```bash
# 새 기능 개발 시작
cd backend
npm run dev

# 새 터미널에서 테스트 Watch
npm run test:watch
```

### Phase 6-8 구현

- Phase 6: Life Record (생활 기록)
- Phase 7: Community (커뮤니티)
- Phase 8: Achievements (업적)

자세한 내용은 `docs/tasks.md` 참고

### 배포

- Frontend: Vercel, Netlify
- Backend: Railway, Render, AWS
- Database: MongoDB Atlas

---

## 📚 추가 문서

- **[핸드오버 문서](HANDOVER.md)** - 전체 프로젝트 개요
- **[명세서](spec.md)** - 기능 상세
- **[개발 계획](plan.md)** - 단계별 계획
- **[작업 목록](tasks.md)** - 개발 태스크

---

## 💡 팁

### 개발 효율화

1. **nodemon 사용** - 코드 변경 시 자동 재시작
   ```bash
   npm run dev  # 이미 설정됨
   ```

2. **MongoDB Compass** - GUI로 데이터 확인
   - https://www.mongodb.com/products/compass

3. **Postman/Thunder Client** - API 테스트
   - VS Code Extension: Thunder Client 추천

### 디버깅

**Backend 로그:**
```bash
# Winston 로그 확인
tail -f backend/logs/combined.log
```

**Frontend 콘솔:**
- 브라우저 개발자 도구 (F12)
- Network 탭으로 API 호출 확인

---

## ❓ 자주 묻는 질문

### Q: Gemini API 키가 필수인가요?
A: 아니요. API 키 없이도 기본 학습 계획이 제공됩니다.

### Q: 데이터는 어디에 저장되나요?
A: MongoDB에 저장됩니다. (로컬 또는 Atlas)

### Q: 모바일에서도 되나요?
A: 네, 반응형 웹이지만 최적화는 추가 개선 필요합니다.

### Q: 배포는 어떻게 하나요?
A: Frontend는 Vercel, Backend는 Railway 추천합니다.

---

**시작하는데 문제가 있나요?**
- GitHub Issues에 질문 남기기
- 또는 docs/HANDOVER.md의 문제 해결 섹션 참고

**Happy Coding! 🚀**

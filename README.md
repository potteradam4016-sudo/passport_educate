# 배움여권 백엔드

초등학교 세계 지리 학습 앱 "배움여권"의 백엔드 서버입니다.

## 기술 스택

- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **ORM**: Prisma
- **DB**: PostgreSQL
- **Auth**: JWT
- **File Upload**: Multer (로컬 저장, 나중에 S3 교체 가능)

---

## 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

```bash
cp .env.example .env
# .env 파일 열어서 DATABASE_URL, JWT_SECRET 수정
```

### 3. PostgreSQL 설치 & DB 생성

```bash
# macOS (Homebrew)
brew install postgresql@16
brew services start postgresql@16
createdb baeum_passport

# 또는 Docker로 간단하게
docker run --name baeum-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=baeum_passport \
  -p 5432:5432 -d postgres:16
```

### 4. DB 마이그레이션

```bash
npm run db:migrate
# 마이그레이션 이름: init
```

### 5. Prisma Client 생성

```bash
npm run db:generate
```

### 6. 기본 데이터(대륙/국가) 삽입

```bash
npm run db:seed
```

### 7. 서버 실행

```bash
npm run dev  # 개발 모드 (자동 재시작)
npm start    # 운영 모드
```

---

## API 엔드포인트

### 인증 없이 가능
| Method | Path | 설명 |
|--------|------|------|
| POST | `/api/users/register` | 학생 프로필 생성 + 여권 발급 |
| GET | `/api/continents` | 전체 대륙 목록 |
| GET | `/api/continents/:id` | 대륙 상세 + 국가 목록 |
| GET | `/api/countries` | 전체 국가 목록 |
| GET | `/api/countries/playable` | 여행 가능한 10개 국가 |
| GET | `/api/countries/:id` | 국가 상세 정보 |
| GET | `/health` | 서버 상태 확인 |

### 로그인 필요 (Authorization: Bearer {token})
| Method | Path | 설명 |
|--------|------|------|
| GET | `/api/users/me` | 내 프로필 조회 |
| PATCH | `/api/users/me` | 프로필/아바타 수정 |
| GET | `/api/users/me/progress` | 학습 현황 요약 |
| GET | `/api/passports/me` | 내 여권 조회 |
| PATCH | `/api/passports/me` | 여권 정보 수정 |
| GET | `/api/games/:countryId` | 국가별 게임 문제 |
| POST | `/api/games/:gameId/submit` | 정답 제출 |
| GET | `/api/visits` | 내 방문 국가 목록 |
| POST | `/api/visits` | 입국심사 결과 저장 |
| GET | `/api/worksheets` | 내 학습지 전체 |
| GET | `/api/worksheets/:countryId` | 특정 국가 학습지 |
| PUT | `/api/worksheets/:countryId` | 학습지 저장/수정 |
| POST | `/api/worksheets/:countryId/images` | 이미지 업로드 |
| DELETE | `/api/worksheets/images/:imageId` | 이미지 삭제 |
| GET | `/api/visas` | 내 사증 목록 |

---

## 게임 문제 데이터 구조

게임 문제는 `questionData` JSON 필드에 저장됩니다. 타입별 구조:

```json
// FLAG_PUZZLE (국기 퍼즐)
{
  "question": "이 국기는 어느 나라일까요?",
  "imageUrl": "/images/flags/japan.png",
  "options": ["중국", "일본", "한국", "베트남"],
  "answer": "일본"
}

// FOOD_QUIZ (전통 음식 맞추기)
{
  "question": "일본의 전통 음식은 무엇일까요?",
  "options": ["스시", "피자", "타코", "파에야"],
  "answer": "스시"
}

// GREETING (전통 인사)
{
  "question": "일본에서 '안녕하세요'는 무엇일까요?",
  "options": ["こんにちは", "你好", "Bonjour", "Hello"],
  "answer": "こんにちは"
}
```

국가별 게임 문제는 **실제 콘텐츠를 받으신 후** `prisma studio`나 별도 스크립트로 추가하세요.

```bash
npm run db:studio  # 브라우저에서 DB 직접 수정 가능
```

---

## 배포 (무료)

- **백엔드**: [Railway](https://railway.app) 또는 [Render](https://render.com)
- **DB**: Railway PostgreSQL 플러그인 (무료 티어 500MB)
- **파일 저장**: 초기에는 로컬, 나중에 Cloudflare R2 (무료 10GB) 교체

---

## 다음 단계

- [ ] 국가별 게임 문제 데이터 입력
- [ ] 국가 상세 정보(축제, 전통의상 등) 데이터 입력
- [ ] 프론트엔드 연결
- [ ] 이미지 저장소 클라우드 전환
- [ ] 교사용 관리자 API 추가 (선택)

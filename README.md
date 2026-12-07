# OAuth-2.0

Google OAuth 2.0으로 로그인한 사용자를 MySQL에 저장하고, 서비스 전용 JWT를 발급하는 Express 서버입니다.

> **[OAuth 2.0 인가 코드 흐름 인터랙티브 설명 →](https://gyoeun666.github.io/OAuth-2.0/)**
> 기본 방식, PKCE, 코드 탈취 시나리오를 요청 단위로 눌러 보며 비교합니다. 실제 HTTP 요청 예시와 브라우저에서 직접 계산하는 PKCE 값을 함께 보여줍니다. (소스: [`docs/index.html`](docs/index.html))

## 로그인 흐름

```
브라우저 ──GET /auth/google──▶ 서버 ──302──▶ Google 로그인
                                              │
브라우저 ◀──{ accessToken }── 서버 ◀──callback──┘
   │          (사용자 조회·생성 → JWT 발급)
   └──GET /users/me  (Authorization: Bearer <accessToken>)
```

1. `/auth/google`이 Google 동의 화면으로 보냅니다 (`profile`, `email` 권한).
2. Google이 `/auth/google/callback`으로 돌려보내면 `provider + sns_id`로 사용자를 찾고, 없으면 새로 만듭니다.
3. 서버는 세션을 쓰지 않고, 사용자 id를 담은 JWT(`sub`)를 응답합니다.
4. 이후 요청은 `Authorization: Bearer <토큰>` 헤더로 인증합니다.

## 기술 스택

Node.js 22 · Express 5 · Passport (passport-google-oauth20) · jsonwebtoken 9 · MySQL (mysql2) · dbmate · Mocha + Supertest · ESLint 10 + Prettier · GitHub Actions

## API

| Method | Path                    | 설명                              |
| ------ | ----------------------- | --------------------------------- |
| GET    | `/health`               | 상태 확인                         |
| GET    | `/auth/google`          | Google 로그인 시작                |
| GET    | `/auth/google/callback` | 로그인 완료, `{ accessToken }` 응답 |
| GET    | `/users/me`             | 내 정보 (Bearer 토큰 필요)        |

에러는 `{ "message": "TOKEN_REQUIRED" }` 형태로 응답합니다. 500 에러는 내부 메시지를 숨깁니다.

## 실행

```bash
npm install
cp .env.example .env   # 값 채우기
npm run db:migrate     # dbmate로 users 테이블 생성
npm run dev
```

Google 클라이언트는 [Google Cloud Console](https://console.cloud.google.com/apis/credentials)에서 OAuth 클라이언트 ID(웹 애플리케이션)를 만들고, 승인된 리디렉션 URI에 `http://localhost:8000/auth/google/callback`을 등록하세요. `GOOGLE_CLIENT_ID`가 비어 있으면 `/auth/google`은 503을 응답합니다.

## 테스트

```bash
npm test
npm run lint
```

테스트는 DB 없이 돌아갑니다. 모델 함수를 테스트용 가짜 함수로 바꿔서 인증 미들웨어, 에러 처리, 사용자 조회·생성 로직, Google 리다이렉트를 검증합니다.

## 구조

```
config/       환경 변수, Passport 전략 등록
routes/       /auth, /users 라우터
controllers/  요청·응답 처리
services/     로그인·토큰·사용자 로직
models/       mysql2 쿼리
middlewares/  JWT 검증, 에러 핸들러
db/           dbmate 마이그레이션
tests/        Mocha + Supertest
```

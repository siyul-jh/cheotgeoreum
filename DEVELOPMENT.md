# 개발 안내

```sh
yarn install
cp .env.example .env   # 값 채우기
yarn dev
```

DB는 Postgres(Neon)에 `db/auth-schema.sql` → `db/schema.sql` 순서로 적용한다. 테이블이 없으면 로그인 API가 500을 낸다. 서버 동기화 테스트는 PGlite(WASM Postgres)에 같은 스키마를 올려 돈다

검사: `yarn typecheck && yarn lint && yarn test && yarn build && yarn check:bundle` (GitHub Actions에서도 같은 순서로 돈다)

- 개발 서버에서는 설치 안내 없이 바로 열린다
- `.env`는 커밋하지 않는다
- `yarn dev --host`로 LAN에 열면 같은 네트워크의 누구나 AI 기능을 호출할 수 있다. 믿을 수 있는 네트워크에서만 잠깐 연다

TanStack Start · React · Tailwind CSS · zustand · Better Auth · Postgres(Neon) · AI SDK · Vercel

## AI 설정

AI 기능은 OpenAI 호환 API를 쓴다. 기본값은 NVIDIA NIM이고 키는 https://build.nvidia.com 에서 발급한다.

| 변수 | 설명 |
| --- | --- |
| `LLM_BASE_URL` | API 주소(`/v1`까지). 필수 |
| `LLM_API_KEY` | API 키. 로컬 LLM은 비워도 된다 |
| `LLM_MODEL` | 모델 이름. 필수 |
| `LLM_IDEAS_MODEL` | 아이디어 추천만 다른 모델로. 비우면 `LLM_MODEL` |

키를 바꾸는 순서:

- 로컬: `.env`의 값을 고치고 `yarn dev`를 다시 실행한다
- Vercel: 프로젝트 Settings → Environment Variables에서 고치고 **다시 배포**해야 반영된다. 이전 키는 확인 뒤 발급처에서 폐기한다

로컬 LLM은 Ollama(`http://localhost:11434/v1`), LM Studio(`http://localhost:1234/v1`)를 쓸 수 있다. 배포한 서버에서는 내 컴퓨터의 `localhost`에 접속할 수 없다.

AI 제공처를 NVIDIA가 아닌 곳으로 바꾸면 개인정보처리방침(`src/routes/privacy.tsx`)과 README의 안내도 함께 고친다.

호출 제한(IP당 시간 30회, 전체 하루 500회)은 `src/shared/api/ai-limit.server.ts`에 있다. Upstash Redis 설정이 없으면 제한하지 않는다

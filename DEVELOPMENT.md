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

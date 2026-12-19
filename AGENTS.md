<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->


## 프로젝트 개발 규칙 (INU 라면가게)

- **게임 이름 & 기술 스택**: "INU 라면가게" — Next.js App Router + TypeScript + Tailwind CSS 사용
- **상태 관리**: 게임 상태는 `zustand`(`store/gameStore.ts`)로 중앙 관리하며, 컴포넌트 내부에 게임 상태를 흩어 직접 관리하지 않는다.
- **게임 규칙 상수**: 시간, 점수, 레시피 등 게임 규칙 상수는 `lib/game/constants.ts`와 `lib/game/recipes.ts`에만 정의한다.
- **점수 계산 로직**: 점수 계산은 `lib/game/score.ts`에 순수 함수로 분리하여 작성하며, UI/화면 코드와 섞지 않는다.
- **서버 점수 검증**: 최종 점수는 클라이언트가 보낸 값을 신뢰하지 않고, 서버 API에서 조리 기록을 받아 다시 계산한다.
- **에셋 경로**: 이미지와 사운드 파일은 각각 `public/images`, `public/sounds`에 배치한다.
- **반응형 지원**: 모바일(세로 화면)과 PC 모두에서 플레이할 수 있도록 반응형으로 구현한다.

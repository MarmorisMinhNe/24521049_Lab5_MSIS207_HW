# TASK_DECOMPOSITION.md – Lab 5 homeworks

Tick each box when it is done and verified.

## Homework 1 – Telemetry reels platform (20%)
- [ ] 100dvh scroll-snap reels with IntersectionObserver playback and guarded `play().catch()`
- [ ] Recoil Telemetry HUD (fps, verticalRecoilDeg, syncOffsetMs, NOMINAL / MARGINAL / DESYNC badge)
- [ ] CSS `@keyframes` marquee, stopped under `prefers-reduced-motion`
- [ ] Filter by player and stage (derived during render, AbortController on fetch)
- [ ] `AppealSignature` unique index `{ reelId, voterHash }`
- [ ] Repeat endorsement returns 409 and the counter does not change
- [ ] Replace the sample seed data with your verified case data
- [ ] Repo + demo

## Homework 2 – Agentic WebMCP copilot (20%)
- [ ] `queryEvidenceTelemetry` (read-only)
- [ ] `compareBanTimeline` (read-only)
- [ ] `draftCommunityAppeal` (writes, zod input validation, approval dialog)
- [ ] Tools register in `useEffect` and unregister on unmount; guarded by `'modelContext' in navigator`
- [ ] Every write tool waits for user approval (`requestUserInteraction`)
- [ ] `public/llms.txt` + `public/robots.txt`
- [ ] Input cleaning; chat text treated as untrusted
- [ ] Demo of both a human user and the AI agent using the app

## Homework 3 – Multi-room chat + deploy (20%)
- [ ] 2 rooms: Community Appeal Hub + Hen Ho Nhung Khong Yeu
- [ ] Exactly 1 WebSocket across 20+ messages (Network → WS)
- [ ] Firebase v10+ Google login + `verifyFirebaseToken` (401 on invalid token)
- [ ] `.env.example` documented, `.env` git-ignored, `ALLOW_DEV_AUTH=false` in production
- [ ] `@container` drawer at 600px with `aria-expanded`
- [ ] 44×44px targets, 4.5:1 contrast, Lighthouse Accessibility ≥ 95
- [ ] Deployed client URL + server URL
- [ ] `AI_FAILURE_AUDIT.md` filled in (15%)

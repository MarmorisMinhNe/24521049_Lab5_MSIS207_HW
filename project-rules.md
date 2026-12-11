# project-rules.md – S3T Lab 5 engineering rules

## State
- The reducer stays pure: no fetch, DOM, timers or random values inside `appReducer`.
- State and dispatch live in separate contexts (`AppStateContext`, `AppDispatchContext`).
- Derived data (filtered lists, page slices, totals) is computed during render. Never copy it into state with `useEffect`.
- List keys are always `item._id`, never the array index.

## Effects
- Every `useEffect` that opens something (observer, socket, subscription, fetch) returns a cleanup.
- Socket effects depend on `[roomId, dispatch]` only. Never put `messages` in the dependency array.
- Fetches inside effects use `AbortController`.

## Backend
- Express 5 async handlers: no callbacks, and errors go to the central error handler.
- Counters change only with `$inc` (no `findById` → `++` → `save()`).
- Protected routes use `verifyFirebaseToken` and return 401 on a missing or bad token.

## Security
- No secrets in Git. Use `.env` (ignored) and `.env.example` (committed, no real values).
- Browser code only reads `VITE_*` variables, and server secrets never use that prefix.
- Every WebMCP tool that changes data waits for the user's approval before calling the API.
- Chat text and AI input are untrusted: validate them (zod), clean them, and render them as text only.

## Accessibility (WCAG 2.2 AA)
- Interactive targets are at least 44×44px, and text contrast is at least 4.5:1.
- Toggle buttons use `aria-pressed` and drawers use `aria-expanded`. New chat messages are announced with `aria-live="polite"`.
- Animations stop under `prefers-reduced-motion: reduce`.

## Git
- Atomic commits: one change per commit, with a clear message (e.g. `feat(reels): add IntersectionObserver auto-pause`).

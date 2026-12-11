# AI_FAILURE_AUDIT.md

Log every broken snippet an AI tool (Copilot, ChatGPT, Claude, ...) gave you during Lab 5.
This is worth 15% of the lab grade, so fill it in with your own real cases.

Common patterns to watch for (slide 29):
1. `useEffect(..., [messages])` → WebSocket reconnects on every message
2. Firebase v8 `firebase.initializeApp()` / `firebase.auth()`
3. Mongoose callbacks or `useNewUrlParser` / `useUnifiedTopology`
4. Dead packages: `react-ticker`, `@material-ui/core` (MUI v4)
5. WebMCP tools that change data without `requestUserInteraction()`

---

## Entry template (copy for each case)

### #N – Short title
- **Date / file:**
- **AI tool used:**
- **Prompt I gave:**
- **What it generated (broken code):**
```js

```
- **What went wrong (symptom):**
- **Root cause:**
- **My verified fix:**
```js

```
- **How I verified it:** (DevTools screenshot, test, Profiler, Network WS tab...)

// DEV ONLY: lets you run the WebMCP tools by hand when your browser
// has no navigator.modelContext. Not included in production builds.
import { useState, useSyncExternalStore } from 'react';
import { devClient, getDevTools, hasNativeWebMcp, subscribeDevTools } from '../agent/modelContext';
import '../styles/AgentPanel.css';

const EXAMPLES = {
  searchEvidenceClips: { player: 'Himass' },
  queryEvidenceTelemetry: { reelId: 'PASTE_A_REEL_ID' },
  compareBanTimeline: { reelId: 'PASTE_A_REEL_ID' },
  draftCommunityAppeal: {
    reelId: 'PASTE_A_REEL_ID',
    summary: 'Handcam shows stable 60fps and normal recoil before the ban was logged.'
  },
  sendSupportMessage: { roomId: 'community-appeal-hub', message: 'Hello from the AI agent' }
};

function DevPanel() {
  const tools = useSyncExternalStore(subscribeDevTools, getDevTools);
  const [toolName, setToolName] = useState('');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);

  const selected = tools.find(t => t.name === toolName);

  function choose(name) {
    setToolName(name);
    setInput(JSON.stringify(EXAMPLES[name] ?? {}, null, 2));
    setOutput('');
  }

  async function run() {
    if (!selected) return;
    setRunning(true);
    setOutput('');
    try {
      const args = JSON.parse(input || '{}');
      const result = await selected.execute(args, devClient);
      setOutput(JSON.stringify(result, null, 2));
    } catch (err) {
      setOutput(`Error: ${err.message}`);
    } finally {
      setRunning(false);
    }
  }

  return (
    <details className="agent-panel">
      <summary>Agent tools (dev) · {tools.length}</summary>
      <p className="agent-note">
        Your browser has no WebMCP, so this panel acts as the AI agent. Copy a reel ID from the
        Evidence tab.
      </p>
      <label>
        <span>Tool</span>
        <select value={toolName} onChange={e => choose(e.target.value)}>
          <option value="">Choose a tool</option>
          {tools.map(t => (
            <option key={t.name} value={t.name}>
              {t.name} {t.readOnlyHint ? '(read-only)' : '(needs approval)'}
            </option>
          ))}
        </select>
      </label>
      {selected && (
        <>
          <p className="agent-note">{selected.description}</p>
          <label>
            <span>Input (JSON)</span>
            <textarea rows={6} value={input} onChange={e => setInput(e.target.value)} />
          </label>
          <button type="button" className="btn btn-primary" disabled={running} onClick={run}>
            {running ? 'Running...' : 'Run tool'}
          </button>
        </>
      )}
      {output && <pre className="agent-output">{output}</pre>}
    </details>
  );
}

export function AgentDevPanel() {
  if (!import.meta.env.DEV || hasNativeWebMcp) return null;
  return <DevPanel />;
}

import { useAppState } from './context/AppProvider';
import { useAuthSync } from './hooks/useAuthSync';
import { useReelsLoader } from './hooks/useReelsLoader';
import { useEvidenceMcp } from './hooks/useEvidenceMcp';
import { useWebMcpChatTools } from './hooks/useWebMcpChatTools';
import { useAgentToolkit } from './hooks/useAgentToolkit';
import { Header } from './components/Header';
import { EvidenceDashboard } from './components/EvidenceDashboard';
import { ReelsFeed } from './components/ReelsFeed';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ConsentDialog } from './components/ConsentDialog';
import { AgentDevPanel } from './components/AgentDevPanel';

export default function App() {
  const { activeTab } = useAppState();

  useAuthSync();
  useReelsLoader();
  useEvidenceMcp();      // Exercise 3.1
  useWebMcpChatTools();  // Exercise 3.2
  useAgentToolkit();     // Homework 2

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="app-main">
        {activeTab === 'evidence' && <EvidenceDashboard />}
        {activeTab === 'reels' && <ReelsFeed />}
        {activeTab === 'chat' && <ChatWorkspace />}
      </main>
      <ConsentDialog />
      <AgentDevPanel />
    </div>
  );
}

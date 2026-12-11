import { useAppState, useAppDispatch } from '../context/AppProvider';
import { ThemeToggle } from './ThemeToggle';
import { LoginButton } from './LoginButton';

const TABS = [
  { id: 'evidence', label: 'Evidence' },
  { id: 'reels', label: 'Reels' },
  { id: 'chat', label: 'Chat' }
];

export function Header() {
  const { activeTab } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <header className="app-header">
      <h1 className="app-title">#JusticeForHimassTanVuu</h1>
      <nav className="tabs" aria-label="Sections">
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            className="tab"
            aria-pressed={activeTab === tab.id}
            onClick={() => dispatch({ type: 'SET_TAB', payload: tab.id })}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="header-actions">
        <ThemeToggle />
        <LoginButton />
      </div>
    </header>
  );
}

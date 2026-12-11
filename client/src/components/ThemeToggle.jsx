// Exercise 0.1 / Sprint 1 check: uses ONLY the dispatch context + memo,
// so React DevTools Profiler shows no render when pages or data change.
import { memo } from 'react';
import { SunMoon } from 'lucide-react';
import { useAppDispatch } from '../context/AppProvider';

export const ThemeToggle = memo(function ThemeToggle() {
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      className="icon-btn"
      aria-label="Toggle dark and light theme"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      <SunMoon size={20} aria-hidden="true" />
    </button>
  );
});

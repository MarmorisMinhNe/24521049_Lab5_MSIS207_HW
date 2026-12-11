// Exercise 0.1: Split Context - state and dispatch live in two different contexts.
// Components that only dispatch (ThemeToggle) never re-render when data changes.
import { createContext, useContext, useEffect, useReducer } from 'react';
import { appReducer, initialState } from './appReducer';

const AppStateContext = createContext(null);
const AppDispatchContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // dataset.theme sync: writes the DOM attribute, no context re-mount
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (ctx === null) throw new Error('useAppState must be used inside <AppProvider>');
  return ctx;
}

export function useAppDispatch() {
  const ctx = useContext(AppDispatchContext);
  if (ctx === null) throw new Error('useAppDispatch must be used inside <AppProvider>');
  return ctx;
}

// Keeps state.user in sync with Firebase login (or the dev user)
import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, devAuthName } from '../lib/firebase';
import { useAppDispatch } from '../context/AppProvider';

export function useAuthSync() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (auth) {
      return onAuthStateChanged(auth, u => {
        dispatch({
          type: 'SET_USER',
          payload: u ? { uid: u.uid, name: u.displayName || u.email || 'User' } : null
        });
      });
    }
    if (devAuthName) {
      dispatch({ type: 'SET_USER', payload: { uid: `dev-${devAuthName}`, name: devAuthName, dev: true } });
    }
  }, [dispatch]);
}

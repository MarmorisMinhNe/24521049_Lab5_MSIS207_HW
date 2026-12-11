// Loads reels once, with AbortController teardown on unmount
import { useEffect } from 'react';
import { api } from '../lib/api';
import { useAppDispatch } from '../context/AppProvider';

export function useReelsLoader() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'LOAD_REELS_START' });

    api
      .listReels({ signal: controller.signal })
      .then(items => dispatch({ type: 'LOAD_REELS_SUCCESS', payload: items }))
      .catch(err => {
        if (err.name !== 'AbortError') {
          dispatch({ type: 'LOAD_REELS_ERROR', payload: err.message });
        }
      });

    return () => controller.abort();
  }, [dispatch]);
}

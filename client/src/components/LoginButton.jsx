import { useState } from 'react';
import { LogIn, LogOut } from 'lucide-react';
import { useAppState } from '../context/AppProvider';
import { firebaseEnabled, loginWithGoogle, logout } from '../lib/firebase';

export function LoginButton() {
  const { user } = useAppState();
  const [error, setError] = useState('');

  if (!firebaseEnabled) {
    return (
      <span className="user-chip" title="Firebase is not configured">
        {user ? `Dev user: ${user.name}` : 'Login not configured'}
      </span>
    );
  }

  async function handleLogin() {
    setError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') setError('Login failed');
    }
  }

  return user ? (
    <button type="button" className="btn" onClick={logout}>
      <LogOut size={18} aria-hidden="true" /> Sign out ({user.name})
    </button>
  ) : (
    <>
      <button type="button" className="btn" onClick={handleLogin}>
        <LogIn size={18} aria-hidden="true" /> Sign in with Google
      </button>
      {error && <span role="alert" className="error-text">{error}</span>}
    </>
  );
}

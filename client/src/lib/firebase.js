// Exercise 2.1: Firebase v10+ Modular SDK (no firebase.auth() v8 namespace)
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const firebaseEnabled = Object.values(config).every(Boolean);

const app = firebaseEnabled ? initializeApp(config) : null;
export const auth = app ? getAuth(app) : null;
export const googleProvider = new GoogleAuthProvider();

// DEV ONLY fallback name (see .env.example)
export const devAuthName = !firebaseEnabled ? import.meta.env.VITE_DEV_AUTH_NAME || '' : '';

export function loginWithGoogle() {
  if (!auth) throw new Error('Firebase is not configured');
  return signInWithPopup(auth, googleProvider);
}

export function logout() {
  return auth ? signOut(auth) : Promise.resolve();
}

// Token for "Authorization: Bearer <token>"
export async function getIdToken() {
  if (auth?.currentUser) return auth.currentUser.getIdToken();
  if (devAuthName) return `dev:${devAuthName}`;
  return null;
}

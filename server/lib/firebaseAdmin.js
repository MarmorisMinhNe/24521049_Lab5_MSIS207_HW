// Firebase Admin is only used to verify ID tokens sent by the browser.
// verifyIdToken() only needs the project id (it checks Google's public keys).
import admin from 'firebase-admin';

export function getAdminAuth() {
  if (!admin.apps.length) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (!projectId && !process.env.GOOGLE_APPLICATION_CREDENTIALS) return null;
    admin.initializeApp(projectId ? { projectId } : undefined);
  }
  return admin.auth();
}

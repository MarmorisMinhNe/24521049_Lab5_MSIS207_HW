// Exercise 2.2 / Homework 3: Bearer token guard (HTTP 401 on missing or invalid token)
import { getAdminAuth } from '../lib/firebaseAdmin.js';

function devUserFromToken(token) {
  // DEV ONLY: "dev:<name>" tokens, so you can test without Firebase.
  const allowed =
    process.env.ALLOW_DEV_AUTH === 'true' && process.env.NODE_ENV !== 'production';
  if (!allowed || !token.startsWith('dev:')) return null;
  const name = token.slice(4).trim().slice(0, 40) || 'Dev User';
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return { uid: `dev-${slug}`, name, dev: true };
}

export async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }
  const token = authHeader.slice('Bearer '.length).trim();

  const devUser = devUserFromToken(token);
  if (devUser) {
    req.user = devUser;
    return next();
  }

  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return res.status(401).json({ error: 'Server auth is not configured (FIREBASE_PROJECT_ID)' });
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(token);
  } catch {
    // Block invalid tokens before anything reaches MongoDB
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.user = decoded; // { uid, name, email, ... }
  next();
}

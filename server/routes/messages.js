// Exercise 2.2 + Homework 3: multi-room chat API
import { Router } from 'express';
import { Message, toPublicMessage } from '../models/Message.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { ROOMS, ROOM_IDS } from '../config/rooms.js';

const router = Router();
const readLimit = rateLimit({ windowMs: 60_000, max: 100 });
const writeLimit = rateLimit({ windowMs: 60_000, max: 30 });

// Remove control characters, collapse whitespace, cap the length
function cleanText(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 2000);
}

function requireRoom(req, res) {
  if (!ROOM_IDS.has(req.params.roomId)) {
    res.status(404).json({ error: 'Room not found' });
    return false;
  }
  return true;
}

router.get('/rooms', (req, res) => res.json(ROOMS));

router.get('/rooms/:roomId/messages', readLimit, async (req, res) => {
  if (!requireRoom(req, res)) return;
  const docs = await Message.find({ roomId: req.params.roomId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json(docs.reverse().map(toPublicMessage));
});

// Saves to MongoDB only. The Change Stream (changeStream.js) does the broadcast.
router.post('/rooms/:roomId/messages', writeLimit, verifyFirebaseToken, async (req, res) => {
  if (!requireRoom(req, res)) return;
  const text = cleanText(req.body?.text);
  if (!text) return res.status(400).json({ error: 'Message text is required' });

  const msg = await Message.create({
    roomId: req.params.roomId,
    senderUid: req.user.uid,
    senderName: (req.user.name || req.user.email || 'Anonymous').slice(0, 80),
    role: req.body?.viaAgent === true ? 'agent' : 'user',
    text
  });
  res.status(201).json(toPublicMessage(msg));
});

export default router;

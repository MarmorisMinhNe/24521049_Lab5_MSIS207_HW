// Exercise 1.2 + Homework 1 + Homework 2 endpoints
import { createHash } from 'node:crypto';
import { Router } from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { fpsStatus } from '../lib/telemetry.js';

const router = Router();
const readLimit = rateLimit({ windowMs: 60_000, max: 100 });

function requireValidId(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ error: 'Invalid id' });
    return false;
  }
  return true;
}

// GET /api/v2/reels?player=Himass&stage=PGS%20Finals&page=1&limit=50
router.get('/reels', readLimit, async (req, res) => {
  const filter = {};
  if (typeof req.query.player === 'string' && req.query.player) filter.player = req.query.player;
  if (typeof req.query.stage === 'string' && req.query.stage) filter.stage = req.query.stage;

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 50));

  const [items, total] = await Promise.all([
    EvidenceReel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    EvidenceReel.countDocuments(filter)
  ]);
  res.json({ items, total, page, limit });
});

// GET /api/v2/reels/:id/telemetry  (HW2 tool: queryEvidenceTelemetry)
router.get('/reels/:id/telemetry', readLimit, async (req, res) => {
  if (!requireValidId(req, res)) return;
  const reel = await EvidenceReel.findById(req.params.id).lean();
  if (!reel) return res.status(404).json({ error: 'Reel not found' });
  res.json({
    reelId: reel._id,
    title: reel.title,
    player: reel.player,
    fps: reel.fps,
    fpsStatus: fpsStatus(reel.fps),
    verticalRecoilDeg: reel.verticalRecoilDeg,
    syncOffsetMs: reel.syncOffsetMs
  });
});

// GET /api/v2/reels/:id/ban-timeline  (HW2 tool: compareBanTimeline)
router.get('/reels/:id/ban-timeline', readLimit, async (req, res) => {
  if (!requireValidId(req, res)) return;
  const reel = await EvidenceReel.findById(req.params.id).lean();
  if (!reel) return res.status(404).json({ error: 'Reel not found' });

  const recorded = reel.recordedAt ? new Date(reel.recordedAt) : null;
  const banned = reel.banLoggedAt ? new Date(reel.banLoggedAt) : null;
  const hasBoth = Boolean(recorded && banned);
  res.json({
    reelId: reel._id,
    player: reel.player,
    recordedAt: recorded,
    banLoggedAt: banned,
    minutesBetween: hasBoth ? Math.round((banned - recorded) / 60_000) : null,
    clipRecordedBeforeBan: hasBoth ? recorded < banned : null
  });
});

/*
  Exercise 1.2 (in-class) version - atomic but NOT idempotent:

  router.patch('/reels/:id/endorse', async (req, res) => {
    const updated = await EvidenceReel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Reel not found' });
    res.status(200).json(updated);
  });

  Homework 1 version below: one endorsement per voter (HTTP 409 on repeat).
*/
async function endorseOnce(req, res) {
  if (!requireValidId(req, res)) return;
  const reelId = req.params.id;

  if (!(await EvidenceReel.exists({ _id: reelId }))) {
    return res.status(404).json({ error: 'Reel not found' });
  }

  // Slide 30: voterHash = sha256(req.ip + req.user.uid)
  const voterHash = createHash('sha256').update(`${req.ip}:${req.user.uid}`).digest('hex');

  // 1. Insert attempt - the unique index rejects duplicates atomically
  try {
    await AppealSignature.create({ reelId, voterHash });
  } catch (err) {
    // 3. Conflict guard: E11000 duplicate key -> 409, counter untouched
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'You already endorsed this reel' });
    }
    throw err;
  }

  // 2. Atomic counter $inc (never findById -> ++ -> save)
  const updated = await EvidenceReel.findByIdAndUpdate(
    reelId,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true }
  );
  res.status(200).json(updated);
}

router.patch('/reels/:id/endorse', verifyFirebaseToken, endorseOnce);
router.post('/reels/:id/signatures', verifyFirebaseToken, endorseOnce); // slide 30 path

export default router;

// Exercise 1.2 + Homework 1: evidence reel schema (Mongoose 8)
import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    player: { type: String, enum: ['Himass', 'TanVuu'], required: true },
    stage: { type: String, trim: true, default: 'Unknown' }, // tournament stage
    zone: { type: String, trim: true, default: 'SEA' },     // server region
    fps: { type: Number, required: true, default: 60, min: 0 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, default: 0 },
    recordedAt: { type: Date },   // when the handcam clip was recorded
    banLoggedAt: { type: Date },  // when the anti-cheat ban was logged
    // Legacy "likes: String" replaced by a validated number
    endorsements: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

// Fast "newest" / "most endorsed" sorting
evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });
evidenceReelSchema.index({ player: 1, stage: 1 });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);

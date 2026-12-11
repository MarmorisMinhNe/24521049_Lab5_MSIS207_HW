// Homework 1: one signature per voter per reel
import mongoose from 'mongoose';

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    voterHash: { type: String, required: true } // sha256 fingerprint, never the raw uid/ip
  },
  { timestamps: true }
);

// Compound unique index: a second insert for the same pair fails with E11000
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);

// Fills the database with SAMPLE reels so you can test the app.
// The titles, numbers and video links are placeholders, not real case evidence.
// Replace them with your own verified clips for the homework.
// Run: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { AppealSignature } from './models/AppealSignature.js';

const VIDEOS = [
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4'
];

const BAN_LOGGED_AT = new Date('2026-09-23T10:00:00+07:00'); // ban date from the slides
const STAGES = ['PGS Group Stage', 'PGS Finals', 'Scrim'];
const PLAYERS = ['Himass', 'TanVuu'];
const FPS = [60, 59.8, 59.5, 58.2, 56.4, 54.1];
const RECOIL = [14.2, 13.9, 14.6, 15.1, 13.4, 14.0];

const reels = Array.from({ length: 14 }, (_, i) => {
  const player = PLAYERS[i % 2];
  const stage = STAGES[i % STAGES.length];
  return {
    title: `[SAMPLE] ${player} handcam POV #${i + 1}`,
    videoUrl: VIDEOS[i % VIDEOS.length],
    player,
    stage,
    zone: i % 3 === 0 ? 'EU' : 'SEA',
    fps: FPS[i % FPS.length],
    verticalRecoilDeg: RECOIL[i % RECOIL.length],
    syncOffsetMs: (i * 7) % 40,
    recordedAt: new Date(BAN_LOGGED_AT.getTime() - (i + 1) * 36 * 60 * 60 * 1000),
    banLoggedAt: BAN_LOGGED_AT
  };
});

await connectDB(process.env.MONGODB_URI);
await AppealSignature.deleteMany({});
await EvidenceReel.deleteMany({});
await EvidenceReel.insertMany(reels);
console.log(`Inserted ${reels.length} sample reels`);
await mongoose.disconnect();

// Lab 5 backend entry point (Express 5 + Mongoose 8)
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import reelsRouter from './routes/reels.js';
import messagesRouter from './routes/messages.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { startChangeStreams } from './changeStream.js';
import { AppealSignature } from './models/AppealSignature.js';

const app = express();

// Needed so req.ip is the real client IP behind Render / Railway / Vercel proxies
app.set('trust proxy', 1);

const allowedOrigins = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(',').map(s => s.trim())
  : true;
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/v2', reelsRouter);
app.use('/api/v2', messagesRouter);

app.use(notFound);
app.use(errorHandler); // Express 5 sends rejected async handlers here

const PORT = Number(process.env.PORT) || 5000;

await connectDB(process.env.MONGODB_URI);
// Build the { reelId, voterHash } unique index before accepting votes (HW1)
await AppealSignature.init();
startChangeStreams();

app.listen(PORT, () => {
  console.log(`Lab 5 API listening on http://localhost:${PORT}`);
});

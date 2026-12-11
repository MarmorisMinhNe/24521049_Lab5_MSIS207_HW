// Exercise 2.2 + slide 27: MongoDB Change Streams -> Pusher broadcast
import { Message, toPublicMessage } from './models/Message.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { pusher, broadcast } from './lib/pusher.js';

const NOT_A_REPLICA_SET = 40573;

// Opens a change stream and re-opens it after errors (with back-off)
function resilientWatch(label, openStream, onChange, attempt = 0) {
  const stream = openStream();

  stream.on('change', async change => {
    try {
      await onChange(change);
    } catch (err) {
      console.error(`[${label}] broadcast failed:`, err.message);
    }
  });

  stream.on('error', async err => {
    try {
      await stream.close();
    } catch {
      /* already closed */
    }
    if (err.code === NOT_A_REPLICA_SET) {
      console.error(
        `[${label}] Change Streams need a replica set (MongoDB Atlas works). Real-time broadcast is off.`
      );
      return;
    }
    const delay = Math.min(30_000, 2000 * 2 ** attempt);
    console.error(`[${label}] change stream error: ${err.message}. Reconnecting in ${delay} ms`);
    setTimeout(() => resilientWatch(label, openStream, onChange, attempt + 1), delay);
  });
}

export function startChangeStreams() {
  if (!pusher) {
    console.warn('Pusher keys missing in server/.env: real-time broadcast is off.');
    return;
  }

  // Chat: broadcast every inserted message to its room channel
  resilientWatch(
    'messages',
    () => Message.watch([{ $match: { operationType: 'insert' } }]),
    async change => {
      const doc = change.fullDocument;
      await broadcast(`room-${doc.roomId}`, 'chat-message', toPublicMessage(doc));
    }
  );

  // Evidence: broadcast inserts / updates (e.g. endorsement counters)
  resilientWatch(
    'evidence',
    () =>
      EvidenceReel.watch(
        [{ $match: { operationType: { $in: ['insert', 'update'] } } }],
        { fullDocument: 'updateLookup' }
      ),
    async change => {
      if (!change.fullDocument) return;
      await broadcast('room-telemetry', 'evidence-updated', {
        operationType: change.operationType,
        document: change.fullDocument
      });
    }
  );

  console.log('Change Streams started (messages, evidence)');
}

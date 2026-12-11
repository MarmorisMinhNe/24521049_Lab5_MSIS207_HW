// Server-side Pusher client. Keys come only from process.env.
import Pusher from 'pusher';

const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;

export const pusher =
  PUSHER_APP_ID && PUSHER_KEY && PUSHER_SECRET && PUSHER_CLUSTER
    ? new Pusher({
        appId: PUSHER_APP_ID,
        key: PUSHER_KEY,
        secret: PUSHER_SECRET,
        cluster: PUSHER_CLUSTER,
        useTLS: true
      })
    : null;

export async function broadcast(channel, event, data) {
  if (!pusher) return;
  await pusher.trigger(channel, event, data);
}

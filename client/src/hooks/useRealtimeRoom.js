// Exercise 2.1: leak-free Pusher hook - exactly 1 WebSocket per room.
import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useAppDispatch } from '../context/AppProvider';

const PUSHER_KEY = import.meta.env.VITE_PUSHER_KEY;
const PUSHER_CLUSTER = import.meta.env.VITE_PUSHER_CLUSTER;

export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!roomId) return;
    if (!PUSHER_KEY || !PUSHER_CLUSTER) {
      console.info('VITE_PUSHER_KEY / VITE_PUSHER_CLUSTER not set: live updates are off.');
      return;
    }

    // Keys come from .env - nothing hardcoded
    const pusher = new Pusher(PUSHER_KEY, { cluster: PUSHER_CLUSTER });
    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);

    channel.bind('chat-message', data => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    });

    // Mandatory teardown: prevents socket accumulation
    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]); // NO [messages] here - that was the legacy leak
}

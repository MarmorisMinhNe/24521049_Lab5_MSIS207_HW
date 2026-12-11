// Exercise 2.1 + Homework 3: one chat room
import { useEffect, useRef, useState } from 'react';
import { useAppState, useAppDispatch } from '../context/AppProvider';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';
import { api } from '../lib/api';
import { getIdToken } from '../lib/firebase';
import { SendButton } from './SendButton';

export function ChatRoom({ room }) {
  const { messages, user } = useAppState();
  const dispatch = useAppDispatch();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);

  useRealtimeRoom(room.id); // exactly 1 WebSocket while this room is open

  // Load history once per room, cancel if the room changes
  useEffect(() => {
    const controller = new AbortController();
    api
      .listMessages(room.id, controller.signal)
      .then(list => dispatch({ type: 'SET_MESSAGES', payload: { roomId: room.id, messages: list } }))
      .catch(err => {
        if (err.name !== 'AbortError') setError(`Could not load messages: ${err.message}`);
      });
    return () => controller.abort();
  }, [room.id, dispatch]);

  // Keep the newest message in view (DOM sync - a valid useEffect)
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  async function send(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setError('');

    const token = await getIdToken();
    if (!token) {
      setError('Sign in to send messages');
      return;
    }
    setSending(true);
    try {
      const saved = await api.postMessage(room.id, value, token);
      // Show it right away; the Pusher copy with the same _id is merged, not duplicated
      dispatch({ type: 'APPEND_MESSAGE', payload: saved });
      setText('');
    } catch (err) {
      setError(err.status === 401 ? 'Your session expired. Sign in again.' : err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="chat-room" aria-labelledby="room-title">
      <header className="chat-room-header">
        <h2 id="room-title">{room.name}</h2>
        <p>{room.description}</p>
      </header>

      <ul className="chat-messages" ref={listRef} aria-live="polite" aria-relevant="additions">
        {messages.length === 0 && <li className="chat-empty">No messages yet.</li>}
        {messages.map(m => (
          <li key={m._id} className="chat-bubble">
            <span className="chat-sender">
              {m.senderName}
              {m.role === 'agent' && <span className="agent-tag">via AI agent</span>}
            </span>
            {/* Rendered as text: React escapes it, so chat content can't inject HTML */}
            <span className="chat-text">{m.text}</span>
            <time dateTime={m.createdAt}>
              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </time>
          </li>
        ))}
      </ul>

      <form className="chat-form" onSubmit={send}>
        <label htmlFor="chat-input" className="visually-hidden">Message</label>
        <input
          id="chat-input"
          value={text}
          maxLength={2000}
          autoComplete="off"
          placeholder={user ? `Message ${room.name}` : 'Sign in to chat'}
          onChange={e => setText(e.target.value)}
        />
        <SendButton disabled={sending || !text.trim()} />
      </form>
      {error && <p role="alert" className="error-text">{error}</p>}
    </section>
  );
}

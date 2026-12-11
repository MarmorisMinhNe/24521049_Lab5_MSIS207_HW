// Homework 3: multi-room chat workspace with an adaptive drawer (@container at 600px)
import { Menu } from 'lucide-react';
import { useAppState, useAppDispatch } from '../context/AppProvider';
import { ROOMS } from '../lib/rooms';
import { ChatRoom } from './ChatRoom';
import '../styles/ChatWorkspace.css';

export function ChatWorkspace() {
  const { activeRoom, drawerOpen } = useAppState();
  const dispatch = useAppDispatch();
  const room = ROOMS.find(r => r.id === activeRoom) ?? ROOMS[0];

  return (
    <div className="chat-workspace-container">
      <div className="chat-workspace">
        <button
          type="button"
          className="drawer-toggle"
          aria-expanded={drawerOpen}
          aria-controls="chat-drawer"
          onClick={() => dispatch({ type: 'TOGGLE_DRAWER' })}
        >
          <Menu size={20} aria-hidden="true" /> Rooms
        </button>

        <nav
          id="chat-drawer"
          className="chat-drawer"
          data-open={drawerOpen}
          aria-label="Chat rooms"
        >
          <ul>
            {ROOMS.map(r => (
              <li key={r.id}>
                <button
                  type="button"
                  className="room-btn"
                  aria-current={r.id === room.id ? 'true' : undefined}
                  onClick={() => dispatch({ type: 'SET_ROOM', payload: r.id })}
                >
                  <strong>{r.name}</strong>
                  <span>{r.description}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* key forces a clean remount (and one new socket) per room */}
        <ChatRoom key={room.id} room={room} />
      </div>
    </div>
  );
}

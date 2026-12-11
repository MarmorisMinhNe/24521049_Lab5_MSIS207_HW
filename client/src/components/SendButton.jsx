// Exercise 3.2 refactor: CSS Modules + lucide-react
// (replaces styled-components and phosphor-react)
import { Send } from 'lucide-react';
import styles from './SendButton.module.css';

export function SendButton({ disabled }) {
  return (
    <button
      type="submit"
      className={`${styles.sendBtn} chat-send-btn`}
      disabled={disabled}
      aria-label="Send message"
    >
      <Send size={20} aria-hidden="true" />
    </button>
  );
}

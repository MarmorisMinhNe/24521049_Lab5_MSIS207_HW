// Exercise 3.2 / Sprint 3: mutating chat tool with a human consent gate
import { useEffect } from 'react';
import { z } from 'zod';
import { api } from '../lib/api';
import { getIdToken } from '../lib/firebase';
import { ROOMS, ROOM_IDS } from '../lib/rooms';
import { getModelContext } from '../agent/modelContext';
import { requestConsent } from '../agent/consentStore';
import { sanitizeText, formatZodError } from '../agent/sanitize';
import { useAppDispatch } from '../context/AppProvider';

const inputSchema = z
  .object({
    roomId: z.enum(ROOM_IDS),
    message: z.string().min(1).max(2000)
  })
  .strict();

export function useWebMcpChatTools() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const modelContext = getModelContext();
    if (!modelContext) return;

    modelContext.registerTool({
      name: 'sendSupportMessage',
      description: 'Post a verified telemetry appeal message to a public chat room. Needs user approval.',
      inputSchema: {
        type: 'object',
        properties: {
          roomId: { type: 'string', enum: ROOM_IDS },
          message: { type: 'string', maxLength: 2000 }
        },
        required: ['roomId', 'message'],
        additionalProperties: false
      },
      readOnlyHint: false,
      annotations: { readOnlyHint: false },
      execute: async (input, client) => {
        const parsed = inputSchema.safeParse(input);
        if (!parsed.success) throw new Error(`Invalid input - ${formatZodError(parsed.error)}`);
        const { roomId } = parsed.data;
        const message = sanitizeText(parsed.data.message);
        if (!message) throw new Error('Message is empty after cleaning');

        const token = await getIdToken();
        if (!token) throw new Error('The user is not logged in');

        // Mandatory human-in-the-loop consent BEFORE any network request
        const roomName = ROOMS.find(r => r.id === roomId)?.name ?? roomId;
        const approved = await requestConsent(
          client,
          `An AI agent wants to post this message to "${roomName}":\n\n"${message}"`
        );
        if (!approved) throw new Error('Action canceled by user');

        const saved = await api.postMessage(roomId, message, token, { viaAgent: true });
        dispatch({ type: 'APPEND_MESSAGE', payload: saved });
        return { posted: true, messageId: saved._id };
      }
    });

    return () => modelContext.unregisterTool('sendSupportMessage');
  }, [dispatch]);
}

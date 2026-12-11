// Homework 2: the 3 typed WebMCP tools (slide 31)
//   queryEvidenceTelemetry  - read-only
//   compareBanTimeline      - read-only
//   draftCommunityAppeal    - writes (needs consent + zod validation)
import { z } from 'zod';
import { api } from '../lib/api';
import { requestConsent } from './consentStore';
import { sanitizeText, formatZodError } from './sanitize';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'must be a 24-character reel id');

const reelIdSchema = z.object({ reelId: objectId }).strict();

const appealSchema = z
  .object({
    reelId: objectId,
    summary: z.string().min(20, 'at least 20 characters').max(1000)
  })
  .strict();

const reelIdJsonSchema = {
  type: 'object',
  properties: { reelId: { type: 'string', description: '24-character reel id' } },
  required: ['reelId'],
  additionalProperties: false
};

function parseOrThrow(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) throw new Error(`Invalid input - ${formatZodError(result.error)}`);
  return result.data;
}

let nextDraftId = 1;

export function buildAgentTools(dispatch) {
  return [
    {
      name: 'queryEvidenceTelemetry',
      description: 'Returns fps, fps stability status, vertical weapon recoil and desync for one evidence reel.',
      inputSchema: reelIdJsonSchema,
      readOnlyHint: true,
      annotations: { readOnlyHint: true },
      execute: async input => {
        const { reelId } = parseOrThrow(reelIdSchema, input);
        return api.getTelemetry(reelId);
      }
    },
    {
      name: 'compareBanTimeline',
      description: 'Compares the anti-cheat ban log time with the time the handcam clip was recorded.',
      inputSchema: reelIdJsonSchema,
      readOnlyHint: true, // server rate limit: 100 req/min
      annotations: { readOnlyHint: true },
      execute: async input => {
        const { reelId } = parseOrThrow(reelIdSchema, input);
        return api.getBanTimeline(reelId);
      }
    },
    {
      name: 'draftCommunityAppeal',
      description:
        'Stages a community appeal draft for one reel in the page. The human user must approve it first.',
      inputSchema: {
        type: 'object',
        properties: {
          reelId: { type: 'string', description: '24-character reel id' },
          summary: { type: 'string', minLength: 20, maxLength: 1000 }
        },
        required: ['reelId', 'summary'],
        additionalProperties: false
      },
      readOnlyHint: false, // mutation tool
      annotations: { readOnlyHint: false },
      execute: async (input, client) => {
        // 1. Validate BEFORE asking the user
        const { reelId, summary } = parseOrThrow(appealSchema, input);
        const cleanSummary = sanitizeText(summary, 1000);

        // 2. Verify the reel exists using real data
        const telemetry = await api.getTelemetry(reelId);

        // 3. Strict consent gate
        const approved = await requestConsent(
          client,
          `An AI agent wants to stage an appeal draft for "${telemetry.title}":\n\n"${cleanSummary}"`
        );
        if (!approved) throw new Error('Action canceled by user');

        // 4. Stage the payload in app state
        const draft = {
          id: `draft-${nextDraftId++}`,
          reelId,
          reelTitle: telemetry.title,
          summary: cleanSummary,
          telemetry
        };
        dispatch({ type: 'STAGE_APPEAL', payload: draft });
        return { staged: true, draftId: draft.id };
      }
    }
  ];
}

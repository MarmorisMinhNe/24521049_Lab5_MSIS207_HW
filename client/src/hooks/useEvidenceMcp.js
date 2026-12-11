// Exercise 3.1: expose one read-only tool to browser AI agents
import { useEffect } from 'react';
import { z } from 'zod';
import { api } from '../lib/api';
import { getModelContext } from '../agent/modelContext';

const inputSchema = z.object({ player: z.enum(['Himass', 'TanVuu']) });

export function useEvidenceMcp() {
  useEffect(() => {
    const modelContext = getModelContext(); // null when WebMCP is not available
    if (!modelContext) return;

    modelContext.registerTool({
      name: 'searchEvidenceClips',
      description: 'Query FPS telemetry and handcam clips by player (Himass or TanVuu)',
      inputSchema: {
        type: 'object',
        properties: { player: { type: 'string', enum: ['Himass', 'TanVuu'] } },
        required: ['player']
      },
      readOnlyHint: true,
      annotations: { readOnlyHint: true },
      execute: async input => {
        const { player } = inputSchema.parse(input);
        const clips = await api.listReels({ player });
        return clips.map(c => ({
          reelId: c._id,
          title: c.title,
          stage: c.stage,
          fps: c.fps,
          verticalRecoilDeg: c.verticalRecoilDeg,
          endorsements: c.endorsements
        }));
      }
    });

    // Teardown on unmount: no ghost tools
    return () => modelContext.unregisterTool('searchEvidenceClips');
  }, []);
}

// One place for every call to the Express API
const BASE = import.meta.env.VITE_API_URL ?? '';

async function apiFetch(path, { method = 'GET', body, token, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

const id = value => encodeURIComponent(value);

export const api = {
  listReels: ({ player, signal } = {}) => {
    const params = new URLSearchParams({ limit: '100' });
    if (player) params.set('player', player);
    return apiFetch(`/api/v2/reels?${params}`, { signal }).then(d => d.items);
  },
  getTelemetry: reelId => apiFetch(`/api/v2/reels/${id(reelId)}/telemetry`),
  getBanTimeline: reelId => apiFetch(`/api/v2/reels/${id(reelId)}/ban-timeline`),
  endorse: (reelId, token) =>
    apiFetch(`/api/v2/reels/${id(reelId)}/endorse`, { method: 'PATCH', token }),

  listMessages: (roomId, signal) => apiFetch(`/api/v2/rooms/${id(roomId)}/messages`, { signal }),
  postMessage: (roomId, text, token, { viaAgent = false } = {}) =>
    apiFetch(`/api/v2/rooms/${id(roomId)}/messages`, {
      method: 'POST',
      token,
      body: { text, viaAgent }
    })
};

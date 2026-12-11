// Small in-memory rate limiter (100 req/min for read endpoints, as llms.txt promises).
// Fine for a single server; use a shared store (e.g. Redis) when running several.
export function rateLimit({ windowMs = 60_000, max = 100 } = {}) {
  const hits = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    if (hits.size > 10_000) {
      for (const [key, entry] of hits) {
        if (now - entry.start >= windowMs) hits.delete(key);
      }
    }

    let entry = hits.get(req.ip);
    if (!entry || now - entry.start >= windowMs) {
      entry = { start: now, count: 0 };
      hits.set(req.ip, entry);
    }
    entry.count += 1;

    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.start + windowMs - now) / 1000)));
      return res.status(429).json({ error: 'Too many requests' });
    }
    next();
  };
}

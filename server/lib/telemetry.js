// Homework 1 telemetry rules (same thresholds as the client HUD)
// NOMINAL: 60fps +/- 1% (>= 59.4) | MARGINAL: 55-59.4 | DESYNC: < 55
export function fpsStatus(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

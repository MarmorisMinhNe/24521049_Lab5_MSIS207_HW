// Homework 1 telemetry helpers (pure functions)

// NOMINAL: 60fps +/- 1% (>= 59.4) | MARGINAL: 55-59.4 | DESYNC: < 55
export function fpsStatus(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

// Example recoil baselines per server region (degrees). Replace with your own data.
const ZONE_BASELINE_DEG = { SEA: 14.0, EU: 13.6, NA: 13.8 };

// How far a clip's vertical recoil is from the region baseline
export function calcZoneDelta(verticalRecoilDeg, zone) {
  const baseline = ZONE_BASELINE_DEG[zone] ?? ZONE_BASELINE_DEG.SEA;
  return Number((verticalRecoilDeg - baseline).toFixed(1));
}

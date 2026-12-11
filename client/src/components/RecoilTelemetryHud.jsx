// Homework 1 (slide 30): Recoil Telemetry HUD overlay
import { useMemo } from 'react';
import { calcZoneDelta, fpsStatus } from '../lib/telemetry';

export function RecoilTelemetryHud({ telemetry, zone }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;

  // Regional variance against the server-zone baseline
  const regionalVariance = useMemo(
    () => calcZoneDelta(verticalRecoilDeg, zone),
    [verticalRecoilDeg, zone]
  );

  // Badges: NOMINAL (60 +/- 1%), MARGINAL (55-59), DESYNC (< 55)
  const badgeState = fpsStatus(fps);

  return (
    <div className="hud-overlay" aria-label="Recoil telemetry">
      <span className={`badge badge-${badgeState.toLowerCase()}`}>{badgeState}</span>
      <dl>
        <div><dt>fps</dt><dd>{fps.toFixed(1)}</dd></div>
        <div><dt>verticalRecoilDeg</dt><dd>{verticalRecoilDeg.toFixed(1)}°</dd></div>
        <div>
          <dt>vs {zone} baseline</dt>
          <dd>{regionalVariance > 0 ? '+' : ''}{regionalVariance}°</dd>
        </div>
        <div><dt>syncOffset</dt><dd>{syncOffsetMs} ms</dd></div>
      </dl>
    </div>
  );
}

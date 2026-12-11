import { memo } from 'react';
import { fpsStatus } from '../lib/telemetry';

export const EvidenceCard = memo(function EvidenceCard({ data }) {
  const status = fpsStatus(data.fps);
  return (
    <article className="evidence-card">
      <h3>{data.title}</h3>
      <p className="meta">{data.player} · {data.stage}</p>
      <dl className="stats">
        <div><dt>FPS</dt><dd>{data.fps} <span className={`badge badge-${status.toLowerCase()}`}>{status}</span></dd></div>
        <div><dt>Recoil</dt><dd>{data.verticalRecoilDeg}°</dd></div>
        <div><dt>Endorsed</dt><dd>{data.endorsements}</dd></div>
      </dl>
      <p className="reel-id">ID: <code>{data._id}</code></p>
    </article>
  );
});

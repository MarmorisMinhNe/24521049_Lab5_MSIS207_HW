// Homework 2: appeal drafts staged by the draftCommunityAppeal WebMCP tool
import { useAppState, useAppDispatch } from '../context/AppProvider';

export function AppealDrafts() {
  const { appealDrafts } = useAppState();
  const dispatch = useAppDispatch();
  if (appealDrafts.length === 0) return null;

  return (
    <section className="appeal-drafts" aria-labelledby="drafts-heading">
      <h2 id="drafts-heading">Staged appeal drafts</h2>
      <ul>
        {appealDrafts.map(d => (
          <li key={d.id} className="draft">
            <h3>{d.reelTitle}</h3>
            <p>{d.summary}</p>
            <p className="meta">
              {d.telemetry.fps} fps ({d.telemetry.fpsStatus}) · recoil {d.telemetry.verticalRecoilDeg}°
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => dispatch({ type: 'REMOVE_APPEAL', payload: d.id })}
            >
              Remove draft
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

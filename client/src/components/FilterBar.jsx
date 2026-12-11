// Homework 1: filter by player tag and tournament stage
import { useMemo } from 'react';
import { useAppState, useAppDispatch } from '../context/AppProvider';
import { uniqueStages } from '../lib/selectors';

const PLAYERS = ['', 'Himass', 'TanVuu'];

export function FilterBar() {
  const { evidenceList, filterPlayer, filterStage } = useAppState();
  const dispatch = useAppDispatch();
  const stages = useMemo(() => uniqueStages(evidenceList), [evidenceList]);

  return (
    <div className="filter-bar" role="group" aria-label="Filter evidence">
      {PLAYERS.map(p => (
        <button
          key={p || 'all'}
          type="button"
          className="chip"
          aria-pressed={filterPlayer === p}
          onClick={() => dispatch({ type: 'SET_FILTER', payload: { player: p } })}
        >
          {p || 'All players'}
        </button>
      ))}

      <label className="stage-select">
        <span>Stage</span>
        <select
          value={filterStage}
          onChange={e => dispatch({ type: 'SET_FILTER', payload: { stage: e.target.value } })}
        >
          <option value="">All stages</option>
          {stages.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

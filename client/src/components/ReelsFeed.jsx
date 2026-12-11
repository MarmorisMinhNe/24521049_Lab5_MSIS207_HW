// Exercise 1.1 / Homework 1: vertical reels feed with derived filtering
import { useMemo } from 'react';
import { useAppState } from '../context/AppProvider';
import { filterReels } from '../lib/selectors';
import { FilterBar } from './FilterBar';
import { ReelCard } from './ReelCard';
import '../styles/Reels.css';

export function ReelsFeed() {
  const { evidenceList, filterPlayer, filterStage, reelsStatus, reelsError } = useAppState();

  // Zero-effect derived filtering
  const reels = useMemo(
    () => filterReels(evidenceList, filterPlayer, filterStage),
    [evidenceList, filterPlayer, filterStage]
  );

  return (
    <section className="reels-page" aria-label="Handcam reels">
      <div className="reels-filter">
        <FilterBar />
      </div>
      {reelsStatus === 'error' && <p role="alert" className="error-text">{reelsError}</p>}
      <div className="reels-feed">
        {reels.map(reel => (
          <ReelCard key={reel._id} reel={reel} />
        ))}
        {reelsStatus === 'ready' && reels.length === 0 && (
          <p className="reels-empty">No reels match these filters.</p>
        )}
      </div>
    </section>
  );
}

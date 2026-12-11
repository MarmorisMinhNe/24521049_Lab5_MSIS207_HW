// Sprint 1: evidence dashboard shell (Exercise 0.1 + 0.2)
import { useAppState } from '../context/AppProvider';
import { FilterBar } from './FilterBar';
import { EvidenceGrid } from './EvidenceGrid';
import { AppealDrafts } from './AppealDrafts';
import '../styles/EvidenceGrid.css';

export function EvidenceDashboard() {
  const { reelsStatus, reelsError } = useAppState();

  return (
    <section className="evidence-container" aria-labelledby="evidence-heading">
      <h2 id="evidence-heading">Evidence archive</h2>
      <FilterBar />
      {reelsStatus === 'loading' && <p role="status">Loading evidence...</p>}
      {reelsStatus === 'error' && (
        <p role="alert" className="error-text">
          Could not load evidence: {reelsError}. Is the server running on port 5000?
        </p>
      )}
      {reelsStatus === 'ready' && <EvidenceGrid />}
      <AppealDrafts />
    </section>
  );
}

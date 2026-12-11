// Exercise 0.2: zero-effect derived pagination.
// filtered / totalPages / paginated are calculated during render - never stored in state.
import { useMemo } from 'react';
import { useAppState, useAppDispatch } from '../context/AppProvider';
import { filterReels } from '../lib/selectors';
import { EvidenceCard } from './EvidenceCard';
import { Pagination } from './Pagination';

export function EvidenceGrid() {
  const { evidenceList, filterPlayer, filterStage, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  const filtered = useMemo(
    () => filterReels(evidenceList, filterPlayer, filterStage),
    [evidenceList, filterPlayer, filterStage]
  );

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const page = Math.min(currentPage, totalPages);

  const paginated = useMemo(
    () => filtered.slice((page - 1) * pageSize, page * pageSize),
    [filtered, page, pageSize]
  );

  if (filtered.length === 0) {
    return <p>No clips match these filters. Did you run <code>npm run seed</code> in the server?</p>;
  }

  return (
    <>
      <div className="evidence-grid">
        {paginated.map(item => (
          <EvidenceCard key={item._id} data={item} />
        ))}
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        onChange={p => dispatch({ type: 'SET_PAGE', payload: p })}
      />
    </>
  );
}

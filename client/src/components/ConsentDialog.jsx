// Human-in-the-loop consent modal for every mutating AI tool
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { answerConsent, getPendingConsent, subscribeConsent } from '../agent/consentStore';

export function ConsentDialog() {
  const pending = useSyncExternalStore(subscribeConsent, getPendingConsent);
  const dialogRef = useRef(null);

  // DOM sync: open / close the native <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (pending && !dialog.open) dialog.showModal();
    if (!pending && dialog.open) dialog.close();
  }, [pending]);

  return (
    <dialog
      ref={dialogRef}
      className="consent-dialog"
      aria-labelledby="consent-title"
      onCancel={e => {
        e.preventDefault(); // Esc key = Cancel
        answerConsent(false);
      }}
    >
      <h2 id="consent-title">Approve AI agent action?</h2>
      <p className="consent-message">{pending?.message}</p>
      <div className="consent-actions">
        <button type="button" className="btn" onClick={() => answerConsent(false)}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" onClick={() => answerConsent(true)}>
          Approve
        </button>
      </div>
    </dialog>
  );
}

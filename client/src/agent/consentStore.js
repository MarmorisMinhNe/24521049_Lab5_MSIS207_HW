// Human-in-the-loop consent.
// askUser() returns a Promise<boolean> that resolves when the person clicks
// Approve or Cancel in <ConsentDialog />.

let pending = null; // { message, resolve }
const listeners = new Set();

function emit() {
  listeners.forEach(fn => fn());
}

export function askUser(message) {
  return new Promise(resolve => {
    pending?.resolve(false); // only one question at a time - the older one is canceled
    pending = { message, resolve };
    emit();
  });
}

export function answerConsent(approved) {
  const current = pending;
  pending = null;
  emit();
  current?.resolve(approved === true);
}

export function subscribeConsent(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getPendingConsent() {
  return pending;
}

/**
 * Exercise 3.2 / Homework 2 consent gate.
 * Uses client.requestUserInteraction() when the WebMCP host gives a client,
 * and shows our own dialog inside it. Returns true only if the person approved.
 */
export async function requestConsent(client, message) {
  const ask = () => askUser(message);
  if (client && typeof client.requestUserInteraction === 'function') {
    const result = await client.requestUserInteraction(ask);
    return result === true;
  }
  return ask();
}

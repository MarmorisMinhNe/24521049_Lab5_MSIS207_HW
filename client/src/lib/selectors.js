// Derived data (Exercise 0.2 / Homework 1): computed during render, never stored
export function filterReels(list, player, stage) {
  return list.filter(r => (!player || r.player === player) && (!stage || r.stage === stage));
}

export function uniqueStages(list) {
  return [...new Set(list.map(r => r.stage).filter(Boolean))].sort();
}

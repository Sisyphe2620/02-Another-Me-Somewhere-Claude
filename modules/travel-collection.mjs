// MAP-001: isolated candidate; not wired to the game or persistent storage.
export function createTravelCollection(placeIds, exploredIds = []) {
  if (!Array.isArray(placeIds) || !Array.isArray(exploredIds)) {
    throw new TypeError('Expected arrays of place IDs');
  }
  const known = new Set();
  for (const id of placeIds) {
    if (typeof id !== 'string' || !id.trim() || known.has(id)) {
      throw new TypeError('Place IDs must be unique non-empty strings');
    }
    known.add(id);
  }
  const explored = new Set();
  function requirePlace(id) {
    if (!known.has(id)) throw new RangeError('Unknown place ID');
  }
  for (const id of exploredIds) {
    requirePlace(id);
    explored.add(id);
  }
  return Object.freeze({
    explore(id) {
      requirePlace(id);
      if (explored.has(id)) return false;
      explored.add(id);
      return true;
    },
    isExplored(id) {
      requirePlace(id);
      return explored.has(id);
    },
    snapshot() {
      return [...explored];
    }
  });
}

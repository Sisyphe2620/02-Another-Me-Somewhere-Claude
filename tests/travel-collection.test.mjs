import test from 'node:test';
import assert from 'node:assert/strict';
import { createTravelCollection } from '../modules/travel-collection.mjs';

test('places start unexplored; repeat arrival does not duplicate collection', () => {
  const c = createTravelCollection(['a', 'b']);
  assert.equal(c.isExplored('a'), false);
  assert.equal(c.explore('a'), true);
  assert.equal(c.explore('a'), false);
  assert.equal(c.isExplored('a'), true);
  assert.equal(c.isExplored('b'), false);
  assert.deepEqual(c.snapshot(), ['a']);
});
test('restore deduplicates, snapshot and caller arrays cannot mutate state', () => {
  const known = ['a', 'b'];
  const restored = ['b', 'b'];
  const c = createTravelCollection(known, restored);
  known.push('c'); restored.push('a'); c.snapshot().push('a');
  assert.deepEqual(c.snapshot(), ['b']);
  assert.throws(() => c.explore('c'), RangeError);
  assert.deepEqual(createTravelCollection(['a', 'b'], c.snapshot()).snapshot(), ['b']);
});
test('reject malformed catalog and unknown IDs without changing collection', () => {
  for (const ids of [null, [''], [' '], [1], ['a', 'a']]) {
    assert.throws(() => createTravelCollection(ids), TypeError);
  }
  assert.throws(() => createTravelCollection(['a'], null), TypeError);
  assert.throws(() => createTravelCollection(['a'], ['b']), RangeError);
  const c = createTravelCollection(['a']);
  assert.throws(() => c.explore('b'), RangeError);
  assert.throws(() => c.isExplored('b'), RangeError);
  assert.deepEqual(c.snapshot(), []);
});

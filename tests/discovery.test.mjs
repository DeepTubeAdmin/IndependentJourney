// Run with node --experimental-strip-types --test tests/discovery.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { discoveryOrder } from '../src/lib/discoveryOrder.ts';

const viewer = { approx_lat: 36, approx_lng: -86 };
const rows = [
  { id: 'active', recently_active: true, distance_miles: 150, created_at: '2025-02-01' },
  { id: 'unknown', distance_miles: null, created_at: '2026-01-01' },
  { id: 'nearby', distance_miles: 0, created_at: '2025-01-01' },
];
const ids = list => list.map(row => row.id);

test('a preference can lift an inactive profile without removing anyone', () => {
  const boosts = [{ ids: new Set(['unknown']), points: 25 }];
  assert.deepEqual(ids(discoveryOrder(rows, 'Recommended', viewer, boosts)), ['unknown', 'active', 'nearby']);
  assert.deepEqual(ids(rows), ['active', 'unknown', 'nearby']);
});

test('missing preferences preserve ties and early start dates remain visible', () => {
  const boosts = [{ ids: new Set(['active']), points: 20, invert: true }];
  assert.deepEqual(ids(discoveryOrder(rows, 'Recommended', {}, boosts)), ['unknown', 'nearby', 'active']);
  assert.deepEqual(discoveryOrder(rows, 'Recommended', {}, []), rows);
});

test('the other tabs ignore preference boosts and retain missing distances', () => {
  const boosts = [{ ids: new Set(['nearby']), points: 25 }];
  assert.deepEqual(discoveryOrder(rows, 'Recently active', viewer, boosts), rows);
  assert.deepEqual(ids(discoveryOrder(rows, 'Newest', viewer, boosts)), ['unknown', 'active', 'nearby']);
  assert.deepEqual(ids(discoveryOrder(rows, 'Near you', viewer, boosts)), ['nearby', 'active', 'unknown']);
  assert.deepEqual(discoveryOrder(rows, 'Near you', {}, boosts), rows);
});

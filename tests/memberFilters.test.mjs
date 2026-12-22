import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterGroups, invalid, patch, shared, tags } from '../src/lib/memberFilters.ts';

test('each range is one removable filter, Now survives cleanup and sorting is separate', () => {
  const f = patch(
    {},
    {
      states: ['TX', 'TN'],
      base_min: 0,
      base_max: 65000,
      age_min: 21,
      age_max: 32,
      start_months: 0,
      sort: 'distance',
    },
  );
  const list = tags(filterGroups(true, true, true), f);
  assert.equal(list.length, 5);
  assert.equal(f.start_months, 0);
  const next = patch(f, list.find((t) => t.label.startsWith('Age')).remove);
  assert.equal(next.age_min, undefined);
  assert.equal(next.age_max, undefined);
  assert.equal(next.base_max, 65000);
});

test('switching roles keeps only shared criteria', () => {
  assert.deepEqual(shared({ start_months: 0, experience: 'experienced', verified_only: true, base_max: 40000 }), {
    verified_only: true,
    start_months: 0,
  });
  assert.deepEqual(shared({ ship: true, clinic_state: 'TX', active_only: true }), { active_only: true });
});
test('contradictory ranges and locations cannot be applied', () => {
  assert.ok(invalid({ country_scope: 'international', states: ['TX'] }));
  assert.ok(invalid({ age_min: 30, age_max: 21 }));
  assert.ok(invalid({ base_min: 65000, base_max: 64000 }));
  assert.equal(invalid({ base_min: 65000, base_max: 65000 }), '');
});

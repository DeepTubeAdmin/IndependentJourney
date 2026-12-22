import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterGroups, invalid, legacyQuery, matchesPreview, patch, shared, tags } from '../src/lib/memberFilters.ts';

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
  assert.deepEqual(shared({ ship: true, us_only: true, active_only: true }), { active_only: true });
});
test('contradictory ranges cannot be applied', () => {
  assert.ok(invalid({ age_min: 30, age_max: 21 }));
  assert.ok(invalid({ base_min: 65000, base_max: 64000 }));
  assert.equal(invalid({ base_min: 65000, base_max: 65000 }), '');
});

test('removed controls are absent for both roles and both backend versions', () => {
  for (const legacy of [true, false]) {
    for (const gc of [true, false]) {
      const fields = filterGroups(gc, true, true, legacy).flatMap(group => group.fields);
      const keys = fields.map(field => field.key);
      for (const key of ['clinic_ready','consulted_attorney','clinic_state','with_photo','country_scope']) {
        assert.ok(!keys.includes(key));
      }
      assert.equal(keys.includes('us_only'), !gc);
      assert.equal(keys.includes('international_ips_ok'), gc);
      assert.equal(keys.includes('base_min'), gc || !legacy);
      assert.ok(!JSON.stringify(fields).includes('International only'));
    }
  }
});

test('older RPC supports surrogate caps, flexible compensation and multiple states', () => {
  const f = { role: 'surrogate', base_max: 65000, states: ['CA', 'TX'], active_only: true };
  assert.deepEqual(legacyQuery(f), {role: 'surrogate', comp_max: 65000});
  assert.deepEqual(legacyQuery({role: 'surrogate',only_open:true}), {role:'surrogate', compensation_open:true});
  assert.equal(legacyQuery({...f,role:'intended_parent'}), null);
  assert.equal(legacyQuery({...f,base_min:30000}), null);
  assert.equal(matchesPreview(f,{state:'TX',recently_active:true}),true);
  assert.equal(matchesPreview(f,{state:'TX',recently_active:false}),false);
  assert.equal(matchesPreview(f,{state:'FL',recently_active:true}),false);
});

test('only show controls supported by the old RPC when it is in use', () => {
  for (const gc of [true,false]) {
    const role = gc ? 'surrogate' : 'intended_parent';
    for (const field of filterGroups(gc,true,true,true).flatMap(group => group.fields)) {
      if (field.kind === 'cap') continue;
      const value = field.kind === 'states' ? ['TN'] : Object.keys(field.choices ?? {})[0] ?? true;
      assert.ok(legacyQuery({role,[field.key]:value}),field.key);
    }
  }
});

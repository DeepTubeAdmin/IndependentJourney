import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availableStep, missingGroup } from '../src/lib/ipStep.ts';

for (const [required, optional] of [
  ['budget_range', ['offer_type', 'offer_min', 'offer_max']],
  ['clinic_name', ['clinic_selected', 'clinic_state', 'clinic_city']],
]) {
  const step = { fields: [required, ...optional].map(key => ({ key, table: 'ip_details' })) };
  const all = Object.fromEntries(optional.map(key => [key, null]));
  test(required + ' remains editable on older or partially migrated databases', () => {
    for (const missing of optional) {
      const answers = { ...all };
      delete answers[missing];
      assert.deepEqual(availableStep(step, answers).fields, [step.fields[0]]);
    }
    assert.deepEqual(availableStep(step, {}).fields, [step.fields[0]]);
  });
  test(required + ' retains all optional fields when columns exist, even when null', () => {
    assert.equal(availableStep(step, all), step);
  });
  test(required + ' only permits an explicit skip for a recognized missing optional field', () => {
    const error = key => "Could not find the '" + key + "' column of 'ip_details' in the schema cache";
    for (const key of optional) assert.ok(missingGroup(step, error(key)));
    assert.equal(missingGroup(step, error(required)), null);
    assert.equal(missingGroup(step, 'Permission denied'), null);
  });
}

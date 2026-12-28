import type { Step } from '@/config/questionnaire';

// loadAnswers reads ip_details.*. Null is a valid, unanswered column.
// Treat each group as a unit so members can never submit a partial range.
const offer = ['offer_type', 'offer_min', 'offer_max'];
const clinic = ['clinic_selected', 'clinic_state', 'clinic_city'];

export function availableStep(step: Step, answers: Record<string, unknown>): Step {
  const fields = step.fields.filter(field => {
    if (field.table !== 'ip_details') return true;
    const group = offer.includes(field.key) ? offer : clinic.includes(field.key) ? clinic : [];
    return group.every(key => Object.prototype.hasOwnProperty.call(answers, key));
  });
  return fields.length === step.fields.length ? step : { ...step, fields };
}

// A stale PostgREST cache can reject a write even if the read returned the columns.
// Offer an explicit skip only for the optional group in this step.
export function missingGroup(step: Step, message: string) {
  const match = /Could not find the '([^']+)' column of 'ip_details' in the schema cache/i.exec(message);
  if (!match || !step.fields.some(field => field.table === 'ip_details' && field.key === match[1])) return null;
  if (offer.includes(match[1])) return 'base compensation';
  if (clinic.includes(match[1])) return 'clinic selection and location';
  return null;
}

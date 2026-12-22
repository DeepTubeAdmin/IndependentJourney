import type { BrowseFilters as Filters } from './browse';

export type Key = keyof Filters;
export type Field = {
  key: Key;
  label: string;
  choices?: Record<string, string>;
  kind?: 'states' | 'multi' | 'cap' | 'age' | 'amount';
  help?: string;
};
export type Group = { title: string; fields: Field[] };
const comfort = { comfortable: 'Comfortable', to_discuss: 'To discuss', not_comfortable: 'Not comfortable' };
const timeline = { 0: 'Now', 3: '3 months', 6: '6 months', 12: '12 months' };
const chip = (key: Key, label: string, choices?: Record<string, string>, help?: string): Field => ({
  key,
  label,
  choices,
  help,
});
const verified = chip('verified_only', 'ID verified');
const active = chip('active_only', 'Recently active');
const relationship = chip('relationship_level', 'Preferred contact', {
  minimal: 'Minimal contact',
  regular_updates: 'Regular updates',
  close: 'Close relationship',
});
const medical = [
  chip('termination_comfort', 'Termination for medical reasons', comfort),
  chip('reduction_comfort', 'Selective reduction', comfort),
  chip('open_to_twins', 'Open to twins', comfort),
];

// Keep the unmodified questionnaire and historical saved searches separate from the Browse UI.
export function filterGroups(gc: boolean, located: boolean, opposite: boolean, legacy = false): Group[] {
  const groups = allGroups(gc, located, opposite);
  if (!legacy) return groups;

  // The earlier RPC has a maximum GC compensation filter and no parent offer fields.
  return groups.map(group => ({
    ...group,
    fields: group.fields.flatMap((field): Field[] => {
      switch (field.key) {
        case 'ob_ready': case 'insurance': case 'reduction_comfort': case 'cycle':
        case 'ship': case 'my_location': case 'anywhere': case 'donor':
          return [];
        case 'base_min':
          return gc ? [{ ...field, kind: 'cap' }] : [];
        case 'willing_to_travel':
          return [{ ...field, choices: { yes: 'Yes' } }];
        case 'ip_types':
          return [chip('open_to_ip_type', field.label, field.choices)];
        default:
          return [field];
      }
    }),
  })).filter(group => group.fields.length > 0);
}

function allGroups(gc: boolean, located: boolean, opposite: boolean): Group[] {
  const location: Field[] = [
    { key: 'states', label: gc ? 'Surrogate states' : 'Parents’ states', kind: 'states' },
  ];
  if (located)
    location.push(
      chip('radius_miles', 'Distance from me', {
        25: '25 mi',
        50: '50 mi',
        100: '100 mi',
        150: '150 mi',
        250: '250 mi',
        500: '500 mi',
      }),
    );
  const amount: Group = {
    title: gc ? 'Base compensation' : 'Base compensation offered',
    fields: [{ key: 'base_min', label: 'Base compensation', kind: 'amount' }],
  };
  if (gc)
    return [
      {
        title: 'Location & availability',
        fields: [
          ...location,
          chip('start_months', 'Ready to start within', timeline),
          chip('willing_to_travel', 'Willing to travel', { yes: 'Yes', flexible: 'Yes or discuss' }),
          active,
        ],
      },
      {
        title: 'Experience & readiness',
        fields: [
          chip('experience', 'Surrogacy experience', { first_time: 'First-time', experienced: 'Experienced' }),
          chip('ob_ready', 'OB/GYN clearance reported'),
          verified,
          { key: 'age_min', label: 'Surrogate age', kind: 'age' },
        ],
      },
      { ...amount, fields: [...amount.fields, chip('insurance', 'Reports insurance covers surrogacy')] },
      {
        title: 'Journey compatibility',
        fields: [
          relationship,
          {
            key: 'ip_types',
            label: 'Open to working with',
            kind: 'multi',
            choices: { couples: 'Couples', single_parents: 'Single parents', lgbtq_families: 'LGBTQ+ families' },
            help: 'Matches all selected groups, including surrogates open to everyone.',
          },
          chip('international_ips_ok', 'Open to international parents'),
          ...medical,
        ],
      },
      {
        title: 'Advanced preferences',
        fields: [
          chip('untested_embryos_ok', 'Open to untested embryos'),
          chip('carry_donor_embryos', 'Open to donor eggs or sperm'),
          chip(
            'cycle',
            'Cycle preference',
            { natural: 'Natural', medicated: 'Medicated', either: 'Either only' },
            'Natural and medicated also include people open to either.',
          ),
        ],
      },
    ];
  return [
    {
      title: 'Journey readiness',
      fields: [
        chip('embryos_status', 'Embryo status', {
          created: 'Created',
          in_progress: 'In progress',
          not_yet: 'Not yet',
        }),
        chip('start_months', 'Hoping to start within', timeline),
        chip('embryos_tested', 'Genetically tested embryos'),
        active,
      ],
    },
    {
      title: 'Location & travel',
      fields: [
        chip('us_only', 'US-based parents only'),
        ...location,
        ...(opposite
          ? [
              chip(
                'my_location',
                'Open to my location',
                undefined,
                'Includes nationwide and matching same-state preferences. Driving distance is unspecified.',
              ),
            ]
          : []),
        chip('anywhere', 'Open to surrogates anywhere in the US'),
        chip('ship', 'Willing to ship embryos'),
      ],
    },
    {
      title: 'Family & relationship',
      fields: [
        chip('family_structure', 'Family structure', { couple: 'Couple', single: 'Single parent' }),
        relationship,
        verified,
      ],
    },
    amount,
    { title: 'Advanced preferences', fields: [...medical, chip('donor', 'Using donor eggs or sperm')] },
  ];
}
export function patch(f: Filters, changes: Partial<Filters>): Filters {
  return Object.fromEntries(
    Object.entries({ ...f, ...changes }).filter(
      ([, v]) => v != null && v !== false && v !== '' && (!Array.isArray(v) || v.length),
    ),
  );
}
export function shared(f: Filters): Filters {
  const {
    states,
    radius_miles,
    verified_only,
    active_only,
    start_months,
    relationship_level,
    termination_comfort,
    reduction_comfort,
    open_to_twins,
  } = f;
  return patch(
    {},
    {
      states,
      radius_miles,
      verified_only,
      active_only,
      start_months,
      relationship_level,
      termination_comfort,
      reduction_comfort,
      open_to_twins,
    },
  );
}
export function invalid(f: Filters) {
  if ((f.age_min ?? 21) < 21 || (f.age_max ?? 99) > 99 || (f.age_min ?? 21) > (f.age_max ?? 99))
    return 'Enter an age range from 21 to 99, lowest first.';
  if ((f.base_min ?? 0) > (f.base_max ?? 2147483647) || (f.base_max ?? 0) > 2147483647)
    return 'Enter a valid compensation range, lowest first.';
  return '';
}
export function tags(groups: Group[], f: Filters) {
  return groups
    .flatMap((g) => g.fields)
    .flatMap(({ key, label, choices, kind }) => {
      const tags: { label: string; remove: Filters }[] = [];
      const value = f[key];
      if (kind === 'age' || kind === 'amount' || kind === 'cap') {
        const money = kind !== 'age';
        const lo = money ? f.base_min : f.age_min,
          hi = money ? f.base_max : f.age_max;
        const fmt = (n: number) => (money ? '$' : '') + n.toLocaleString('en-US');
        if (lo != null || hi != null || (money && (f.only_open || f.exclude_open))) {
          const range =
            lo != null ? fmt(lo) + (hi != null ? '–' + fmt(hi) : '+') : hi != null ? 'Up to ' + fmt(hi) : '';
          tags.push({
            label: money
              ? f.only_open
                ? 'Open to discussion only'
                : range + (f.exclude_open ? (range ? ' · ' : '') + 'Stated range only' : '')
              : 'Age ' + range,
            remove: money
              ? { base_min: undefined, base_max: undefined, only_open: undefined, exclude_open: undefined }
              : { age_min: undefined, age_max: undefined },
          });
        }
      } else if (Array.isArray(value)) {
        for (const v of value)
          tags.push({ label: choices?.[v] ?? v, remove: { [key]: value.filter((x) => x !== v) } });
      } else if (value != null || (key === 'willing_to_travel' && f.travel_flexible)) {
        const travel = key === 'willing_to_travel';
        const option = choices?.[f.travel_flexible && travel ? 'flexible' : String(value)];
        tags.push({
          label: option ? label + ' · ' + option : label,
          remove: travel ? { travel_flexible: undefined, willing_to_travel: undefined } : { [key]: undefined },
        });
      }
      return tags;
    });
}

// Convert only criteria supported by the original RPC. Activity and multi-state
// selection are applied to its complete preview pool before counting or paging.
export function legacyQuery(f: Filters, today = new Date()): Filters | null {
  const { states, start_months, base_max, only_open, ...rest } = f;
  delete rest.active_only;
  if (Object.entries(rest).some(([key, value]) => value != null && ![
    'role', 'state', 'verified_only', 'experience', 'relationship_level', 'open_to_twins',
    'termination_comfort', 'willing_to_travel', 'embryos_status', 'embryos_tested',
    'family_structure', 'carry_donor_embryos', 'untested_embryos_ok', 'international_ips_ok',
    'age_min', 'age_max', 'radius_miles', 'us_only', 'open_to_ip_type',
  ].includes(key))) return null;
  if ((base_max != null || only_open) && f.role !== 'surrogate') return null;
  const date = new Date(today);
  if (start_months != null) {
    const day = date.getUTCDate();
    date.setUTCMonth(date.getUTCMonth() + start_months, 1);
    const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth()+1, 0));
    date.setUTCDate(Math.min(day, end.getUTCDate()));
  }
  return patch(rest, {
    state: states?.length === 1 ? states[0] : rest.state,
    comp_max: base_max, compensation_open: only_open,
    start_before: start_months == null ? undefined : date.toISOString().slice(0,10),
  });
}

export function matchesPreview(f: Filters, row: {state: string; country?: string|null; recently_active?: boolean|null}) {
  return (!f.active_only || !!row.recently_active) &&
    (!f.states?.length || ((row.country ?? 'US') === 'US' && f.states.includes(row.state)));
}

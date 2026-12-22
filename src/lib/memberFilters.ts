import type { BrowseFilters as Filters } from './browse';

export type Key = keyof Filters;
export type Field = {
  key: Key;
  label: string;
  choices?: Record<string, string>;
  kind?: 'states' | 'multi' | 'clinic' | 'age' | 'amount';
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
const photos = chip('with_photo', 'Has photos');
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

export function filterGroups(gc: boolean, located: boolean, opposite: boolean): Group[] {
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
          photos,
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
        chip('clinic_ready', 'Clinic selected'),
        chip('consulted_attorney', 'Consulted a reproductive attorney'),
        active,
      ],
    },
    {
      title: 'Location & travel',
      fields: [
        chip('country_scope', 'Parents’ location', { us: 'US only', international: 'International only' }),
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
        { key: 'clinic_state', label: 'Clinic state', kind: 'clinic' },
      ],
    },
    {
      title: 'Family & relationship',
      fields: [
        chip('family_structure', 'Family structure', { couple: 'Couple', single: 'Single parent' }),
        relationship,
        verified,
        photos,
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
    with_photo,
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
      with_photo,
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
  if (f.country_scope === 'international' && f.states?.length) return 'Remove US states to search outside the US.';
  return '';
}
export function tags(groups: Group[], f: Filters) {
  return groups
    .flatMap((g) => g.fields)
    .flatMap(({ key, label, choices, kind }) => {
      const tags: { label: string; remove: Filters }[] = [];
      const value = f[key];
      if (kind === 'age' || kind === 'amount') {
        const money = kind === 'amount';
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
          label: kind === 'clinic' ? 'Clinic · ' + value : option ? label + ' · ' + option : label,
          remove: travel ? { travel_flexible: undefined, willing_to_travel: undefined } : { [key]: undefined },
        });
      }
      return tags;
    });
}

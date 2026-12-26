'use client';

import { useEffect, useRef, useState } from 'react';
import { dayCount } from '@/lib/event-dates';
import t from '@/locales/fr/cms.json';

const NAMES = ['dateStart', 'dateEnd', 'durationFr', 'durationEn'] as const;
type Typed = Record<(typeof NAMES)[number], string>;

/** The duration is a text: says so when the number of days changes and the text does not. `values` are the stored ones. */
export function DurationReminder({ values }: { values: Record<string, string> }) {
  const box = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState<Typed | null>(null);

  useEffect(() => {
    const form = box.current?.closest('form');
    if (!form) return;
    const read = () => {
      const data = new FormData(form);
      setTyped(Object.fromEntries(NAMES.map((name) => [name, String(data.get(name) ?? '').trim()])) as Typed);
    };
    form.addEventListener('input', read);
    return () => form.removeEventListener('input', read);
  }, []);

  const before = dayCount(values.dateStart, values.dateEnd);
  const now = typed && dayCount(typed.dateStart, typed.dateEnd);
  const isOld = typed && (typed.durationFr || typed.durationEn) && typed.durationFr === values.durationFr && typed.durationEn === values.durationEn;
  return (
    <div ref={box} role="status">
      {before && now && before !== now && isOld ? (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">{t.events.durationReminder}</p>
      ) : null}
    </div>
  );
}

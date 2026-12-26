'use client';

import { useState } from 'react';
import { useField } from './form';

const box = 'h-5 w-5 shrink-0 cursor-pointer accent-[#007DA5]';

/** Several choices, stored one per line. Kept in state: the browser would untick them after each save. */
export function Choices({ name, label, options }: { name: string; label: string; options: string[] }) {
  const { value, touch } = useField(name);
  const [chosen, setChosen] = useState(() => value.split('\n').filter(Boolean));
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-heading">{label}</legend>
      <input type="hidden" name={name} value={chosen.join('\n')} />
      <div className="flex flex-wrap gap-x-6">
        {options.map((option) => (
          <label key={option} className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-ink">
            <input
              type="checkbox" checked={chosen.includes(option)} className={box}
              onChange={() => {
                setChosen(chosen.includes(option) ? chosen.filter((other) => other !== option) : [...chosen, option]);
                touch();
              }}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Yes or no: "1" or nothing. */
export function Toggle({ name, label, help }: { name: string; label: string; help: string }) {
  const { id, value, touch } = useField(name);
  const [on, setOn] = useState(value === '1');
  return (
    <div>
      <input type="hidden" name={name} value={on ? '1' : ''} />
      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-semibold text-heading">
        <input
          type="checkbox" checked={on} aria-describedby={`${id}-help`} className={box}
          onChange={() => {
            setOn(!on);
            touch();
          }}
        />
        {label}
      </label>
      <p id={`${id}-help`} className="text-xs text-ink-muted">{help}</p>
    </div>
  );
}

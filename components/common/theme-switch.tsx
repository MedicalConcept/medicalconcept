'use client';

import { useSyncExternalStore } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

type Choice = 'light' | 'device' | 'dark';

const OPTIONS = [
  { choice: 'light', Icon: Sun },
  { choice: 'device', Icon: Monitor },
  { choice: 'dark', Icon: Moon },
] as const;

/** Used when the browser refuses to store anything: the choice then lasts until the page is closed. */
let unsaved: Choice = 'device';

function read(): Choice {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' ? saved : 'device';
  } catch {
    return unsaved;
  }
}

function save(choice: Choice) {
  unsaved = choice;
  try {
    if (choice === 'device') localStorage.removeItem('theme');
    else localStorage.setItem('theme', choice);
  } catch {
    // Private browsing: nothing to save.
  }
  window.dispatchEvent(new Event('themechange'));
}

function subscribe(onChange: () => void) {
  window.addEventListener('themechange', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener('themechange', onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function ThemeSwitch({ labels, onDark = false, className = '' }: {
  labels: Record<Choice | 'group', string>;
  /** For dark bands, which look the same in both themes. */
  onDark?: boolean;
  className?: string;
}) {
  const current = useSyncExternalStore(subscribe, read, () => null);
  return (
    <div
      role="group" aria-label={labels.group}
      className={`inline-flex items-center rounded-md border p-0.5 ${onDark ? 'border-white/15 bg-white/10' : 'border-line bg-muted'} ${className}`}
    >
      {OPTIONS.map(({ choice, Icon }) => (
        <button
          key={choice} type="button" title={labels[choice]} aria-label={labels[choice]} aria-pressed={current === choice}
          onClick={() => save(choice)}
          className={`flex h-6 w-6 items-center min-[360px]:w-7 justify-center rounded transition-colors ${
            current === choice
              ? 'bg-[#007DA5] text-white'
              : onDark ? 'text-slate-300 hover:text-white' : 'text-ink-soft hover:text-heading'
          }`}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

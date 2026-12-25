'use client';

import { useState } from 'react';
import { CircleAlert, Eye, EyeOff, Loader2, Lock, type LucideIcon } from 'lucide-react';
import t from '@/locales/fr/login.json';

// The public forms' fields, a little taller and with room for an icon.
export const inputClass =
  'peer w-full min-h-[50px] pl-11 pr-3.5 py-3 bg-surface border border-line-strong rounded-lg text-base text-ink-strong transition-colors focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand';
export const labelClass = 'block text-sm font-semibold text-heading mb-1.5';

/** Icon inside a field. Place it after the input, in a relative box. */
export function FieldIcon({ Icon }: { Icon: LucideIcon }) {
  return (
    <Icon
      className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-muted transition-colors peer-focus:text-brand"
      aria-hidden="true"
    />
  );
}

export function PasswordField({ name, label, autoComplete, help }: {
  name: string;
  label: string;
  autoComplete: 'current-password' | 'new-password';
  help?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={name} className={labelClass}>{label}</label>
      <div className="relative">
        <input
          id={name} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete}
          required maxLength={128} aria-describedby={help ? `${name}-help` : undefined} className={`${inputClass} pr-12`}
        />
        <FieldIcon Icon={Lock} />
        <button
          type="button" onClick={() => setVisible(!visible)}
          aria-label={`${visible ? t.hidePasswordOf : t.showPasswordOf} ${label}`}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-ink-muted transition-colors hover:text-brand"
        >
          {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {help && <p id={`${name}-help`} className="mt-1 text-xs text-ink-muted">{help}</p>}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  return (
    <div role="alert">
      {message && (
        <p className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm font-semibold text-rose-800">
          <CircleAlert className="mt-px h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {message}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit" disabled={pending}
      className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#007DA5] px-6 py-3 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#00688a] disabled:opacity-60"
    >
      {pending && <Loader2 className="h-5 w-5 animate-spin motion-reduce:hidden" aria-hidden="true" />}
      {pending ? pendingLabel : label}
    </button>
  );
}

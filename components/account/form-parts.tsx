'use client';

import { useState } from 'react';
import t from '@/locales/fr/login.json';

// Same look as the public forms.
export const inputClass =
  'w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007DA5]/20 focus:border-[#007DA5]';
export const labelClass = 'block text-[13px] font-semibold text-[#102B3B] mb-1.5';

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
          required maxLength={128} aria-describedby={help ? `${name}-help` : undefined} className={`${inputClass} pr-24`}
        />
        <button
          type="button" onClick={() => setVisible(!visible)}
          aria-label={`${visible ? t.hidePasswordOf : t.showPasswordOf} ${label}`}
          className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-[#007DA5] hover:underline"
        >
          {visible ? t.hidePassword : t.showPassword}
        </button>
      </div>
      {help && <p id={`${name}-help`} className="mt-1 text-xs text-slate-500">{help}</p>}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  return (
    <div role="alert">
      {message && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-800">{message}</p>
      )}
    </div>
  );
}

export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit" disabled={pending}
      className="min-h-[48px] w-full rounded-lg bg-[#007DA5] px-6 py-3 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#00688a] disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

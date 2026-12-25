'use client';

import { useActionState } from 'react';
import { login, type LoginState } from '@/app/(private)/actions';
import t from '@/locales/fr/login.json';
import { FormError, inputClass, labelClass, PasswordField, SubmitButton } from './form-parts';

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-5">
      <FormError message={state.error && t.errors[state.error]} />
      <div>
        <label htmlFor="username" className={labelClass}>{t.username}</label>
        <input
          id="username" name="username" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false}
          required maxLength={64} defaultValue={state.username} className={inputClass}
        />
      </div>
      <PasswordField name="password" label={t.password} autoComplete="current-password" />
      <SubmitButton pending={pending} label={t.submit} pendingLabel={t.pending} />
    </form>
  );
}

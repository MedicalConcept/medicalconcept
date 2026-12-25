'use client';

import { useActionState } from 'react';
import { changePassword, type PasswordState } from '@/app/(private)/actions';
import t from '@/locales/fr/account.json';
import { FormError, PasswordField, SubmitButton } from './form-parts';

export function PasswordForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-5">
      <FormError message={state.error && t.password.errors[state.error]} />
      {/* Lets password managers update the right account. */}
      <input type="text" name="username" autoComplete="username" defaultValue={username} readOnly hidden />
      <PasswordField name="current" label={t.password.current} autoComplete="current-password" />
      <PasswordField name="next" label={t.password.next} autoComplete="new-password" help={t.password.hint} />
      <PasswordField name="confirm" label={t.password.confirm} autoComplete="new-password" />
      <SubmitButton pending={pending} label={t.password.submit} pendingLabel={t.password.pending} />
    </form>
  );
}

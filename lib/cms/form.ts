import t from '@/locales/fr/cms.json';

/** What a CMS form's action answers. The typed values always come back, so nothing is lost on an error. */
export interface FormState {
  status?: 'saved' | 'unchanged' | 'invalid' | 'failed' | 'signedOut' | 'forbidden' | 'conflict';
  errors?: Record<string, string>;
  values?: Record<string, string>;
  /** Said instead of the usual text once saved. */
  message?: string;
  /** The preview to show in the tab opened by the Preview button. */
  preview?: string;
}

type Problem = keyof typeof t.form.errors;
export interface FieldRule {
  max: number;
  optional?: boolean;
  check?: (value: string) => Problem | null;
}

export const isPhone = (value: string): Problem | null =>
  /^\+?[\d\s().-]+$/.test(value) && /^\d{8,15}$/.test(value.replace(/\D/g, '')) ? null : 'phone';
export const isEmail = (value: string): Problem | null => (/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[a-z]{2,}$/i.test(value) ? null : 'email');

export const oneOf = (options: object) => (value: string): Problem | null => (Object.hasOwn(options, value) ? null : 'choice');

/** Reads only the fields listed in `rules`: anything else sent by the browser is ignored. */
export function readForm<K extends string>(form: FormData, rules: Record<K, FieldRule>) {
  const values = {} as Record<K, string>;
  const errors: Record<string, string> = {};
  for (const [name, rule] of Object.entries(rules) as [K, FieldRule][]) {
    const raw = form.get(name);
    const value = (typeof raw === 'string' ? raw : '').replace(/\r\n/g, '\n').trim();
    values[name] = value.slice(0, rule.max * 2);
    const problem: Problem | null | undefined =
      value.length > rule.max ? 'tooLong' : value ? rule.check?.(value) : rule.optional ? null : 'required';
    if (problem) errors[name] = t.form.errors[problem];
  }
  return { values, errors: Object.keys(errors).length ? errors : null };
}

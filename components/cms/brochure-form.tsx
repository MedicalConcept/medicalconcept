'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BROCHURE_MAX_MB } from '@/lib/cms/upload-rules';
import type { FormState } from '@/lib/cms/form';
import t from '@/locales/fr/cms.json';
import { CmsForm, Field, FileField, SelectField } from './form';

/** Sent to a route rather than a server action, which would have to accept large files from everyone. */
export function BrochureForm({ id, listPath, subjects, values }: { id?: string; listPath: string; subjects: Record<string, string>; values: Record<string, string> }) {
  const router = useRouter();
  const [saves, setSaves] = useState(0);
  /** Kept here: the browser empties the file field after each attempt. */
  const file = useRef<File | null>(null);

  const save = async (_: FormState, form: FormData): Promise<FormState> => {
    const typed = Object.fromEntries([...form].filter(([, value]) => typeof value === 'string')) as Record<string, string>;
    if (file.current && file.current.size > BROCHURE_MAX_MB * 1024 * 1024) {
      return { status: 'invalid', values: typed, errors: { file: t.form.errors.fileTooLarge.replace('{max}', String(BROCHURE_MAX_MB)) } };
    }
    form.delete('file');
    if (file.current) form.set('file', file.current);
    try {
      const answer = await fetch(id ? `/api/brochures/${encodeURIComponent(id)}` : '/api/brochures', { method: 'POST', body: form });
      const state = (await answer.json()) as FormState;
      if (state.status === 'saved') {
        file.current = null;
        setSaves((count) => count + 1);
        if (id) router.refresh();
        else router.push(listPath);
      }
      return { ...state, values: typed };
    } catch {
      return { status: 'failed', values: typed };
    }
  };

  const help = (id ? t.brochures.replaceHelp : t.brochures.fileHelp).replace('{max}', String(BROCHURE_MAX_MB));
  return (
    <CmsForm action={save} values={values} savedText={t.brochures.saved} inline>
      <Field name="label" label={t.brochures.label} />
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <SelectField name="subject" label={t.brochures.subject} options={{ '': t.brochures.choose, ...subjects }} />
        <SelectField name="locale" label={t.brochures.locale} options={{ fr: t.form.french, en: t.form.english }} />
      </div>
      <FileField
        key={saves} name="file" label={id ? t.brochures.replace : t.brochures.file} accept="application/pdf" help={help}
        onFile={(chosen) => {
          file.current = chosen;
        }}
      />
    </CmsForm>
  );
}

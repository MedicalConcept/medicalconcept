'use server';

import { updateTag } from 'next/cache';
import { audit } from '@/lib/auth/request';
import { checkUser } from '@/lib/auth/session';
import { CONTENT_TAG } from '@/lib/cache';
import { isEmail, isPhone, readForm, type FormState } from '@/lib/cms/form';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

const RULES = {
  phone: { max: 30, check: isPhone },
  whatsapp: { max: 30, check: isPhone },
  email: { max: 120, check: isEmail },
  savEmail: { max: 120, check: isEmail },
  addressFr: { max: 200 },
  addressEn: { max: 200 },
  addressShort: { max: 60 },
  hoursFr: { max: 200 },
  hoursEn: { max: 200 },
};

export async function saveContact(_: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = readForm(form, RULES);
  const user = await checkUser('admin');
  if (typeof user === 'string') return { status: user, values };
  if (errors) return { status: 'invalid', errors, values };

  // The number is stored as displayed; the WhatsApp links need its digits alone.
  const { phone, whatsapp, ...texts } = values;
  const next: Record<string, string> = {
    ...texts, phone, phoneFormatted: phone, whatsappDisplay: whatsapp, whatsapp: whatsapp.replace(/\D/g, ''),
  };
  try {
    const { siteConfig } = getPrisma();
    const data = (await siteConfig.findUniqueOrThrow({ where: { key: 'contact' } })).data as Record<string, unknown>;
    const changed = Object.keys(next).filter((key) => data[key] !== next[key]);
    if (!changed.length) return { status: 'unchanged', values };
    await siteConfig.update({ where: { key: 'contact' }, data: { data: { ...data, ...next } as object } });
    const names = changed.map((key) => t.contact[key.replace(/(Fr|En|Formatted|Display)$/, '') as 'phone']);
    await audit({ username: user.username, entity: 'contact', action: 'UPDATE_CONTACT', details: [...new Set(names)].join(', ') });
  } catch (error) {
    console.error('Contact details not saved:', error);
    return { status: 'failed', values };
  }
  updateTag(CONTENT_TAG);
  return { status: 'saved', values };
}

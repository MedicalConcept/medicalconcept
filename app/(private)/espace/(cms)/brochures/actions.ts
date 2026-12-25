'use server';

import { refresh } from 'next/cache';
import { audit } from '@/lib/auth/request';
import { requireUser } from '@/lib/auth/session';
import { removeStored } from '@/lib/cms/files';
import { getPrisma } from '@/lib/db';

export async function deleteBrochure(form: FormData) {
  const user = await requireUser('admin');
  const { brochure } = getPrisma();
  const found = await brochure.findUnique({ where: { id: String(form.get('id')) } });
  if (found && (await brochure.deleteMany({ where: { id: found.id } })).count) {
    await removeStored('brochures', found.filename);
    await audit({ username: user.username, entity: 'brochure', entityId: found.id, action: 'BROCHURE_DELETE', details: `${found.label} (${found.locale.toUpperCase()})` });
  }
  refresh();
}

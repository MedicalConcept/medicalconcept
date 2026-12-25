import type { Metadata } from 'next';
import { BackLink } from '@/components/cms/back-link';
import { BrochureForm } from '@/components/cms/brochure-form';
import { PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { BROCHURES_PATH, brochureSubjects } from '@/lib/cms/brochures';
import t from '@/locales/fr/cms.json';

export const metadata: Metadata = { title: t.brochures.new };
export const instant = false;

export default async function NewBrochurePage() {
  await requireUser('admin');
  return (
    <>
      <BackLink href={BROCHURES_PATH}>{t.brochures.back}</BackLink>
      <PageHeader title={t.brochures.new} intro={t.brochures.newIntro} />
      <Panel>
        <BrochureForm listPath={BROCHURES_PATH} subjects={await brochureSubjects()} values={{ label: '', subject: '', locale: 'fr' }} />
      </Panel>
    </>
  );
}

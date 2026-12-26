import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Download, Eye, Printer } from 'lucide-react';
import { BackLink } from '@/components/cms/back-link';
import { BrochureForm } from '@/components/cms/brochure-form';
import { PageHeader } from '@/components/cms/parts';
import { PreviewPdf, PrintPdf } from '@/components/cms/pdf-actions';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { BROCHURES_PATH, brochureSubjects } from '@/lib/cms/brochures';
import { formatDateTime, formatSize, labelOf } from '@/lib/cms/format';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

export const metadata: Metadata = { title: t.brochures.one };
export const instant = false;

export default async function BrochurePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('admin');
  const { id } = await params;
  const brochure = await getPrisma().brochure.findUnique({ where: { id } });
  if (!brochure) redirect(BROCHURES_PATH);
  const { label, locale, brandId, productId } = brochure;
  const url = `/api/brochures/${id}`;
  const button = `${BUTTON_SECONDARY} flex-1 whitespace-nowrap !px-4`;
  return (
    <>
      <BackLink href={BROCHURES_PATH}>{t.brochures.back}</BackLink>
      <PageHeader title={label} intro={`PDF · ${formatSize(brochure.sizeBytes)} · ${formatDateTime(brochure.updatedAt)}`}>
        <div className="flex shrink-0 flex-wrap gap-3">
          <PreviewPdf url={url} name={`${label} (${labelOf(t.requests.languages, locale)})`} className={button}><Eye className="h-4 w-4" aria-hidden="true" />{t.brochures.preview}</PreviewPdf>
          <a href={url} download className={button}><Download className="h-4 w-4" aria-hidden="true" />{t.brochures.download}</a>
          <PrintPdf url={url} className={button}><Printer className="h-4 w-4" aria-hidden="true" />{t.brochures.print}</PrintPdf>
        </div>
      </PageHeader>
      <BrochureForm
        id={id} pdfUrl={`${url}?v=${encodeURIComponent(brochure.filename)}`} listPath={BROCHURES_PATH} subjects={await brochureSubjects()}
        values={{ label, locale, subject: productId ? `product:${productId}` : `brand:${brandId}` }}
      />
    </>
  );
}

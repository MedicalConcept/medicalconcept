'use client';

import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { SAV_SUMMARY_KEY, SAV_URGENCY_KEYS, type SavSummaryData } from '@/lib/validation/sav-rules';

const subscribe = () => () => {};
const readSummary = () => {
  try {
    return sessionStorage.getItem(SAV_SUMMARY_KEY);
  } catch {
    return null;
  }
};

export function SavSummary() {
  const t = useTranslations();
  const raw = useSyncExternalStore(subscribe, readSummary, () => null);
  if (!raw) return null;
  const summary = JSON.parse(raw) as SavSummaryData;

  const items = [
    { label: t('thankYou.reference'), value: summary.referenceId },
    { label: t('thankYou.device'), value: summary.product },
    { label: t('thankYou.urgency'), value: t(`forms.urgency.${SAV_URGENCY_KEYS[summary.urgency]}`) },
  ];

  return (
    <div className="space-y-3">
      <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm text-slate-600 shadow-2xs">
        {items.map((item) => (
          <span key={item.label}>
            {item.label} <strong className="tabular-nums text-[#102B3B]">{item.value}</strong>
          </span>
        ))}
      </div>
      {summary.attachmentMissing && (
        <p role="status" className="mx-auto max-w-xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {t('thankYou.fileCouldNotBeDelivered')}
        </p>
      )}
    </div>
  );
}

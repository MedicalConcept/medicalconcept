'use client';

import { useSyncExternalStore } from 'react';
import { SAV_SUMMARY_KEY, SAV_URGENCY_LABELS, type SavSummaryData } from '@/lib/validation/sav-rules';

const subscribe = () => () => {};
const readSummary = () => {
  try {
    return sessionStorage.getItem(SAV_SUMMARY_KEY);
  } catch {
    return null;
  }
};

export function SavSummary({ isEn }: { isEn: boolean }) {
  const raw = useSyncExternalStore(subscribe, readSummary, () => null);
  if (!raw) return null;
  const summary = JSON.parse(raw) as SavSummaryData;
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const items = [
    { label: tt('Référence :', 'Reference:'), value: summary.referenceId },
    { label: tt('Appareil :', 'Device:'), value: summary.product },
    { label: tt('Urgence :', 'Urgency:'), value: SAV_URGENCY_LABELS[summary.urgency]?.[isEn ? 'en' : 'fr'] },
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
          {tt(
            "Votre fichier n'a pas pu nous être transmis. Envoyez-le sur WhatsApp en indiquant votre référence.",
            'Your file could not be delivered to us. Please send it on WhatsApp with your reference.'
          )}
        </p>
      )}
    </div>
  );
}

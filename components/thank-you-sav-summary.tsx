'use client';

import { useEffect, useState } from 'react';

interface SavSummary {
  referenceId?: string;
  product?: string;
  serialNumber?: string;
  urgency?: string;
}

export function SavSummary({ isEn }: { isEn: boolean }) {
  const [summary, setSummary] = useState<SavSummary | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('medical_concept_last_sav_submission');
      if (raw) setSummary(JSON.parse(raw));
    } catch {}
  }, []);

  if (!summary) return null;
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  return (
    <div className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-slate-600 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-2xs">
      {summary.referenceId && (
        <span>
          {tt('Référence :', 'Reference:')}{' '}
          <strong className="text-[#102B3B] tabular-nums">{summary.referenceId}</strong>
        </span>
      )}
      {summary.product && (
        <span>
          {tt('Produit :', 'Product:')}{' '}
          <strong className="text-[#102B3B]">{summary.product}</strong>
        </span>
      )}
      {summary.urgency && (
        <span>
          {tt('Urgence :', 'Urgency:')}{' '}
          <strong className="text-[#007DA5]">{summary.urgency}</strong>
        </span>
      )}
    </div>
  );
}

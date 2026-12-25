import type { LucideIcon } from 'lucide-react';

/** Building blocks shared by every CMS page. */

export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-heading">{title}</h1>
        {intro && <p className="mt-1 max-w-2xl text-sm text-ink-soft">{intro}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, intro, action, children }: {
  title?: string;
  intro?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
      {title && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-heading">{title}</h2>
            {intro && <p className="mt-1 text-sm text-ink-soft">{intro}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const TONES = {
  good: 'bg-emerald-50 text-emerald-800',
  bad: 'bg-rose-50 text-rose-800',
  warning: 'bg-amber-50 text-amber-900',
  info: 'bg-sky-50 text-sky-800',
  neutral: 'bg-muted text-ink-soft',
};
export type Tone = keyof typeof TONES;

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[tone]}`}>{children}</span>;
}

/** What an action of an ActionMenu says: an icon, the action, and what it does. */
export function MenuText({ icon: Icon, label, help }: { icon: LucideIcon; label: string; help: string }) {
  return (
    <>
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      <span>
        {label}
        <span className="block text-xs font-normal text-ink-muted">{help}</span>
      </span>
    </>
  );
}

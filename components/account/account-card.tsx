/** Centred card used by the sign-in and password pages. */
export function AccountCard({ heading, intro, children }: { heading: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/originals/medical-logo-1.png" alt="Medical Concept" className="mx-auto mb-6 h-16 w-auto object-contain" />
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:p-8">
          <h1 className="text-2xl font-bold text-[#102B3B]">{heading}</h1>
          <p className="mb-6 mt-2 text-sm text-slate-600">{intro}</p>
          {children}
        </div>
      </div>
    </main>
  );
}

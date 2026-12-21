interface CountryFlagProps {
  country: string;
  className?: string;
}

/** SVG flag for the countries Medical Concept brands come from. */
export function CountryFlag({
  country,
  className = 'w-5 h-5 rounded-full overflow-hidden border border-slate-200/90 shadow-2xs inline-flex items-center justify-center shrink-0 bg-slate-50',
}: CountryFlagProps) {
  const renderSingleFlag = (cName: string, key?: string | number) => {
    switch (cName.trim()) {
      case 'Corée du Sud':
      case 'South Korea':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" fill="white" />
              <circle cx="12" cy="12" r="5" fill="#C60C30" />
              <path d="M12 17C14.7614 17 17 14.7614 17 12C17 9.23858 14.7614 7 12 7C9.23858 7 7 9.23858 7 12C7 14.7614 9.23858 17 12 17Z" fill="#C60C30" />
              <path d="M12 17C9.23858 17 7 14.7614 7 12C7 14.7614 9.23858 16 12 16C14.7614 16 17 14.7614 17 12C17 9.23858 14.7614 7 12 7" fill="#003478" />
              <path d="M4.5 4.5L7 2.5M3.5 6L6 4M2.5 7.5L5 5.5" stroke="#111111" strokeWidth="0.8" strokeLinecap="round" />
              <path d="M17 19.5L19.5 17.5M18 21L20.5 19M19 22.5L21.5 20.5" stroke="#111111" strokeWidth="0.8" strokeLinecap="round" />
              <path d="M17 4.5L19.5 2.5M18 6L20.5 4M19 7.5L21.5 5.5" stroke="#111111" strokeWidth="0.8" strokeLinecap="round" />
              <path d="M4.5 19.5L7 17.5M3.5 21L6 19M2.5 22.5L5 20.5" stroke="#111111" strokeWidth="0.8" strokeLinecap="round" />
            </svg>
          </span>
        );

      case 'Italie':
      case 'Italy':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="8" height="24" fill="#009246" />
              <rect x="8" width="8" height="24" fill="#FFFFFF" />
              <rect x="16" width="8" height="24" fill="#CE2B37" />
            </svg>
          </span>
        );

      case 'Croatie':
      case 'Croatia':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="8" fill="#FF0000" />
              <rect y="8" width="24" height="8" fill="#FFFFFF" />
              <rect y="16" width="24" height="8" fill="#171796" />
              <rect x="10" y="7" width="4" height="6" rx="0.5" fill="#FF0000" stroke="#FFFFFF" strokeWidth="0.4" />
            </svg>
          </span>
        );

      case 'France':
        return (
          <span key={key} className={className} title="France">
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="8" height="24" fill="#002654" />
              <rect x="8" width="8" height="24" fill="#FFFFFF" />
              <rect x="16" width="8" height="24" fill="#ED2939" />
            </svg>
          </span>
        );

      case 'Finlande':
      case 'Finland':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" fill="#FFFFFF" />
              <rect x="6" width="5" height="24" fill="#003580" />
              <rect y="9.5" width="24" height="5" fill="#003580" />
            </svg>
          </span>
        );

      case 'Allemagne':
      case 'Germany':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="8" fill="#000000" />
              <rect y="8" width="24" height="8" fill="#DD0000" />
              <rect y="16" width="24" height="8" fill="#FFCE00" />
            </svg>
          </span>
        );

      case 'Suisse':
      case 'Switzerland':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="24" fill="#D52B1E" />
              <rect x="10" y="5" width="4" height="14" fill="#FFFFFF" />
              <rect x="5" y="10" width="14" height="4" fill="#FFFFFF" />
            </svg>
          </span>
        );

      case 'Autriche':
      case 'Autriche (Austria)':
      case 'Austria':
        return (
          <span key={key} className={className} title={cName}>
            <svg viewBox="0 0 24 24" className="w-full h-full object-cover" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="24" height="8" fill="#ED2939" />
              <rect y="8" width="24" height="8" fill="#FFFFFF" />
              <rect y="16" width="24" height="8" fill="#ED2939" />
            </svg>
          </span>
        );

      default:
        return (
          <span key={key} className={className} title={cName}>
            <span className="text-[10px] leading-none">🌐</span>
          </span>
        );
    }
  };

  // Countries separated by "/" (e.g. "Croatie / Italie") render overlapping flags.
  if (country.includes('/')) {
    const parts = country.split('/').map((p) => p.trim());
    return (
      <span className="inline-flex items-center -space-x-1.5 shrink-0" title={country}>
        {parts.map((p, idx) => renderSingleFlag(p, idx))}
      </span>
    );
  }

  return renderSingleFlag(country);
}

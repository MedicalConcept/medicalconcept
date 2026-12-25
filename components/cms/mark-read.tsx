'use client';

import { startTransition, useEffect, useRef } from 'react';

/** Runs `action` once, when the page is displayed. */
export function MarkRead({ action }: { action: () => Promise<void> }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    startTransition(action);
  }, [action]);
  return null;
}

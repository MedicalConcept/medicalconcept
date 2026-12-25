/** Initials of the capitalised words, without the title: "Dr. Mariem Trabelsi" -> MT. */
export function initialsOf(value: string): string {
  const words = value.replace(/^(Dr|Prof|Pr|Mrs|Mr|Mme|M)\.? /, '').split(/[^A-Za-zÀ-ÿ]+/);
  return words.filter((w) => /^[A-ZÀ-Þ]/.test(w)).slice(0, 2).map((w) => w[0]).join('') || '—';
}

const dateTime = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Tunis' });

export const formatDateTime = (date: Date) => dateTime.format(date);

/** The French label of a stored code, or the code itself when it has none yet. */
export const labelOf = (labels: Record<string, string>, code: string) => (Object.hasOwn(labels, code) ? labels[code] : code);

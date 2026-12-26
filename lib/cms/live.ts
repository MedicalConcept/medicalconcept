/** What the editor and its live preview say to each other. */
export type ToPreview = { kind: 'content'; entries: [string, string][] } | { kind: 'show'; part: string };
export type FromPreview = { kind: 'ready' } | { kind: 'drawn' } | { kind: 'problem'; text: string };
/** What the server answers to the texts of a form. */
export type Drawing = { view: React.ReactNode } | { problem: string };

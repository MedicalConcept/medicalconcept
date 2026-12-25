/** Page titles get "| Medical Concept" from the layout, unless they already name the company. */
export const pageTitle = (title: string) => (title.includes('Medical Concept') ? { absolute: title } : title);

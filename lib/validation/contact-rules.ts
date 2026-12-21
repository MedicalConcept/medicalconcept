/**
 * Single source of truth for contact-form validation rules.
 * Used by the zod schema (app/api/contact/route.ts) and the client-side
 * pre-checks (components/contact-form.tsx) so limits never drift apart.
 */
export const CONTACT_RULES = {
  fullNameMin: 2,
  fullNameMax: 140,
  phoneMax: 40,
  phoneMinDigits: 5,
  emailMax: 140,
  professionMax: 120,
  cityMax: 120,
  deviceMax: 140,
  messageMax: 5000,
} as const;

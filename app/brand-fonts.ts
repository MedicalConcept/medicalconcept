import localFont from "next/font/local";

// Brand fonts — same as the legacy site (Plus Jakarta Sans body, Manrope headings)
// Self-hosted variable fonts from app/fonts/ (no runtime Google Fonts request)
export const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans-var.ttf",
  variable: "--font-plus-jakarta",
  weight: "200 800",
  display: "swap",
});

export const manrope = localFont({
  src: "./fonts/manrope-var.ttf",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

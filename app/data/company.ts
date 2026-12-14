/**
 * Legal identity of the company, used by the imprint and the privacy policy.
 * The name must match the official name exactly, as on the trade registration
 * (Gewerbeanmeldung Eberswalde, 13.05.2026). The GbR is not entered in the
 * Gesellschaftsregister, so the imprint shows no register entry.
 */
export const company = {
  name: "Paul Bernhard Oellers & Oskar Sommer GbR",
  brand: "Schaukel",
  partners: ["Paul Bernhard Oellers", "Oskar Sommer"],
  street: "Bergerstraße 10",
  postalCode: "16225",
  city: "Eberswalde",
  email: "skateboard@schaukel.dev",
} as const

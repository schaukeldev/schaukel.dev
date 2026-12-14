/**
 * Build-time switches for whole sections of the site.
 * A disabled section keeps its code and content in the repo, but its routes
 * are not generated and its links are hidden.
 */
export const FEATURES = {
  /** Off until there is a person responsible for editorial content (§ 18 Abs. 2 MStV). */
  blog: false,
} as const

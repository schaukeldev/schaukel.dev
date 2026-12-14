export type NavLink = {
  key: string
  to: string
}

/**
 * Header navigation. Paths are unprefixed: Nuxt UI links localize them automatically.
 */
export const navLinks: NavLink[] = [
  { key: "services", to: "/#services" },
  { key: "projects", to: "/#projects" },
  { key: "team", to: "/#team" },
  { key: "contact", to: "/#contact" },
  ...(FEATURES.blog
    ? [
        { key: "blog", to: "/blog" },
      ]
    : []),
]

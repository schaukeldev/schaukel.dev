export type TeamMember = {
  id: string
  name: string
  image: string
}

/** Shown when a member's photo is missing (photos are not in git). */
export const PHOTO_PLACEHOLDER = "/team/placeholder.svg"

export const team: TeamMember[] = [
  { id: "paul", name: "Paul Oellers", image: "/team/paul.jpg" },
  { id: "oskar", name: "Oskar Sommer", image: "/team/oskar.jpg" },
]

export type ProjectStatus = "wip"

export type Project = {
  id: "c4" | "chestsort"
  icon: string
  status: ProjectStatus
  platforms: string[]
}

export const projects: Project[] = [
  {
    id: "c4",
    icon: "i-lucide-dumbbell",
    status: "wip",
    platforms: ["Web"],
  },
  {
    id: "chestsort",
    icon: "i-lucide-package-search",
    status: "wip",
    platforms: ["iOS"],
  },
]

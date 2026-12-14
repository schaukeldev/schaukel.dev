export type ProjectStatus = "wip" | "soon"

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
    status: "soon",
    platforms: ["Web", "Hybrid-Native", "Server"],
  },
  {
    id: "chestsort",
    icon: "i-lucide-package-search",
    status: "wip",
    platforms: ["iOS"],
  },
]

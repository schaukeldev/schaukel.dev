export type Service = {
  id: "websites" | "apps" | "hosting" | "it" | "custom"
  icon: string
}

export const services: Service[] = [
  { id: "websites", icon: "i-lucide-globe" },
  { id: "apps", icon: "i-lucide-smartphone" },
  { id: "hosting", icon: "i-lucide-server" },
  { id: "it", icon: "i-lucide-cpu" },
  { id: "custom", icon: "i-lucide-sparkles" },
]

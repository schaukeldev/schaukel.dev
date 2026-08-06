export function copyToClipboard(toCopy: string, message: string = "Copied to clipboard") {
  const toast = useToast()
  navigator.clipboard.writeText(toCopy).then(() => {
    toast.add({ title: message, color: "primary", icon: "i-lucide-check-circle" })
  })
}

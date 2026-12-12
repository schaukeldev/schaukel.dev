type OrientationPermission = { requestPermission?: () => Promise<"granted" | "denied"> }

/** Degrees of tilt from the resting pose that map to the card edge. */
const RANGE = 25

/**
 * Device orientation relative to how the phone was held when tilt started,
 * as -1…1 on both axes. iOS asks for permission, which needs a user gesture,
 * so call `enable` from a tap.
 */
export const useDeviceTilt = () => {
  const tilt = reactive({ x: 0, y: 0, active: false })
  let base: { beta: number, gamma: number } | null = null

  const onOrientation = (event: DeviceOrientationEvent) => {
    if (event.beta === null || event.gamma === null) return
    base ??= { beta: event.beta, gamma: event.gamma }
    const clampUnit = (value: number) => Math.max(-1, Math.min(1, value))
    tilt.x = clampUnit((event.gamma - base.gamma) / RANGE)
    tilt.y = clampUnit((event.beta - base.beta) / RANGE)
    tilt.active = true
  }

  const enable = async () => {
    if (tilt.active || typeof DeviceOrientationEvent === "undefined") return
    const permission = (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission
    if (permission && await permission().catch(() => "denied") !== "granted") return
    window.addEventListener("deviceorientation", onOrientation)
  }

  onBeforeUnmount(() => window.removeEventListener("deviceorientation", onOrientation))

  return { tilt, enable }
}

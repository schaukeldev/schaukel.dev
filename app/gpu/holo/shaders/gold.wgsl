// Gold foil in the site's accent yellow (Tailwind yellow-400, #facc15) instead
// of the example's rainbow: the light still varies over the card, but only
// between deep amber and pale champagne.

// The card writes display (sRGB) values directly, like the example it follows.
export const ACCENT = vec3f(0.98, 0.8, 0.08);
const AMBER = vec3f(0.6, 0.38, 0.05);
const CHAMPAGNE = vec3f(1.0, 0.93, 0.7);

// Replaces pearlColor: a phase-driven sweep from amber through accent to champagne.
export fn goldSheen(phase: f32) -> vec3f {
  let t = 0.5 + 0.5 * cos(6.2831853 * phase);
  return mix(mix(AMBER, ACCENT, smoothstep(0.0, 0.55, t)), CHAMPAGNE, smoothstep(0.55, 1.0, t));
}

// Keeps a colour's brightness but turns its hue into gold.
export fn toGold(colour: vec3f) -> vec3f {
  let luma = dot(colour, vec3f(0.2126, 0.7152, 0.0722));
  return mix(ACCENT, CHAMPAGNE, 0.35) * luma;
}

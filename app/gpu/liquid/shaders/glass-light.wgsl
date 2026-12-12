// Light on the glass rim, after the vgpu liquid-layout example (itself after
// Liquid Glass Studio and kube.io's "Liquid Glass in the Browser"):
// a soft glow on the bevel facing the light, a faint Fresnel edge all round
// and a hairline that catches the light. Inputs are in CSS px.

// Width (CSS px) of the Fresnel edge and the room light it reflects.
const FRESNEL_WIDTH = 4.0;
const ENVIRONMENT = vec3f(0.06, 0.062, 0.075);
// Soft glow on the lit bevel, and how tightly it gathers toward the light.
const SOFT_LIGHT = vec3f(0.035, 0.035, 0.04);
const SOFT_FOCUS = 3.0;
// The rim hairline where it faces the light.
const LINE = vec3f(0.3, 0.31, 0.34);

export struct Rim {
  // Depth inside the edge, CSS px (negative outside).
  depth: f32,
  // Outward unit normal in the screen plane.
  normal: vec2f,
  // 1 on a clean edge, 0 on a ridge of the field (the middle of a neck).
  strength: f32,
}

export fn rimAt(d: f32, grad: vec2f) -> Rim {
  let len = length(grad);
  let n = select(vec2f(0.0, -1.0), grad / len, len > 1e-4);
  return Rim(-d, n, smoothstep(0.0, 0.7, len));
}

// 1 at the rim, fading to 0 about `width` px inside it.
fn rimBand(s: f32, width: f32) -> f32 {
  return clamp(pow(max(1.2 - s / width, 0.0), 5.0), 0.0, 1.0);
}

// Light the bezel adds; `toLight` is the unit direction to the light, `lens` the bezel width.
export fn bezelLight(rim: Rim, toLight: vec2f, lens: f32, dpr: f32, gain: f32, accent: vec3f) -> vec3f {
  let s = rim.depth;
  let t = clamp(1.0 - s / max(lens, 1.0), 0.0, 1.0);
  let toward = dot(rim.normal, toLight);
  let lit = max(toward, 0.0);
  let away = max(-toward, 0.0);

  var colour = SOFT_LIGHT * pow(lit, SOFT_FOCUS) * pow(t, 2.5) * rim.strength * gain;
  colour += ENVIRONMENT * rimBand(s, FRESNEL_WIDTH) * rim.strength;

  let w = max(0.55, 1.0 / dpr);
  let u = max(s - 0.6, 0.0) / w;
  let line = exp(-u * u) * rim.strength;
  let along = 0.25 + 0.35 * pow(lit, 3.0) + 0.1 * pow(away, 4.0);
  return colour + mix(LINE, accent, 0.5) * line * along * gain;
}

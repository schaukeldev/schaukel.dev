// Shades the liquid as transparent smoked glass over whatever lies behind the
// canvas (the particle ocean). Output is premultiplied alpha:
// - inside: a dark tinted body so text stays readable, plus rim light;
// - outside: a soft drop shadow.
// The field comes from field.wgsl (r = distance in CSS px, b = hue, a = energy).

import { linearToSrgb3, tonemapAces } from "@vgpu/wgsl-std/color";
import { bezelLight, rimAt } from "./glass-light.wgsl";

struct Shade {
  viewport: vec2f,
  fieldTexel: vec2f,
  // Key light in CSS px; z is its height above the glass.
  light: vec3f,
  dpr: f32,
  // Bezel width, CSS px; kept under every corner radius.
  lens: f32,
}

@group(0) @binding(0) var fieldTex: texture_2d<f32>;
@group(0) @binding(1) var samp: sampler;
@group(0) @binding(2) var<uniform> shade: Shade;

// Smoked body: colour (linear) and opacity at rest and at full energy.
const BODY = vec3f(0.012, 0.011, 0.016);
const BODY_ALPHA = 0.55;
const BODY_ALPHA_ACTIVE = 0.7;
// Brand accent (yellow) that warms the glass while it moves or is hovered.
const ACCENT = vec3f(1.0, 0.78, 0.12);
const NEUTRAL = vec3f(0.8, 0.82, 0.9);
// Faint sheen around the drifting light, and how far it reaches (CSS px).
const SHEEN = vec3f(0.012, 0.012, 0.014);
const SHEEN_REACH = 520.0;
// Drop shadow: offset and falloff (CSS px), strength.
const SHADOW_OFFSET = vec2f(4.0, 14.0);
const SHADOW_FALLOFF = 26.0;
const SHADOW = 0.35;
const SHADOW_INNER = 18.0;
// The shadow fades out over this many CSS px before the canvas edge, so the
// canvas bounds never show as a dark rectangle on a lit background.
const SHADOW_EDGE = 32.0;
// Gradient span in field texels: smooth normals across the middle of a neck.
const GRADIENT_SPAN = 2.5;

fn fieldAt(uv: vec2f) -> vec4f {
  return textureSampleLevel(fieldTex, samp, uv, 0.0);
}

fn gradientAt(uv: vec2f) -> vec2f {
  let step = shade.fieldTexel * GRADIENT_SPAN;
  let px = step * shade.viewport;
  let gx = (fieldAt(uv + vec2f(step.x, 0.0)).r - fieldAt(uv - vec2f(step.x, 0.0)).r) / (2.0 * px.x);
  let gy = (fieldAt(uv + vec2f(0.0, step.y)).r - fieldAt(uv - vec2f(0.0, step.y)).r) / (2.0 * px.y);
  return vec2f(gx, gy);
}

fn shadowAt(uv: vec2f) -> f32 {
  let d = fieldAt(uv - SHADOW_OFFSET / shade.viewport).r;
  let inside = smoothstep(-SHADOW_INNER, 0.0, d);
  let p = uv * shade.viewport;
  let border = min(min(p.x, p.y), min(shade.viewport.x - p.x, shade.viewport.y - p.y));
  return select(inside, exp(-d / SHADOW_FALLOFF), d > 0.0) * SHADOW * smoothstep(0.0, SHADOW_EDGE, border);
}

fn coverage(d: f32) -> f32 {
  return clamp(0.5 - d * shade.dpr, 0.0, 1.0);
}

fn toDisplay(hdr: vec3f) -> vec3f {
  return linearToSrgb3(tonemapAces(hdr));
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let here = fieldAt(uv);
  let d = here.r;
  let shadow = shadowAt(uv);
  let cov = coverage(d);
  if (cov <= 0.0) {
    return vec4f(0.0, 0.0, 0.0, shadow);
  }

  let p = uv * shade.viewport;
  let energy = clamp(here.a, 0.0, 1.0);
  let tint = mix(NEUTRAL, ACCENT, clamp(here.b + energy * 0.6, 0.0, 1.0));
  let toLight = shade.light.xy - p;
  let lightDir = toLight / max(length(toLight), 1.0);
  let sheen = SHEEN * (1.0 - smoothstep(0.0, SHEEN_REACH, length(toLight)));

  var light = sheen + tint * 0.02 * energy;
  if (-d < shade.lens + 2.0) {
    let rim = rimAt(d, gradientAt(uv));
    let facing = pow(max(dot(rim.normal, lightDir), 0.0), 4.0);
    let gain = (1.0 + 0.15 * facing) * (1.0 + 0.3 * energy);
    light += bezelLight(rim, lightDir, shade.lens, shade.dpr, gain, tint);
  }

  let lit = toDisplay(light);
  let bodyAlpha = mix(BODY_ALPHA, BODY_ALPHA_ACTIVE, energy);
  let rgb = (BODY * bodyAlpha + lit) * cov;
  // Light reads as near-opaque where it is bright; keep rgb <= alpha for the canvas.
  let alpha = max(max(bodyAlpha * cov, shadow * (1.0 - cov)), max(rgb.r, max(rgb.g, rgb.b)));
  return vec4f(rgb, alpha);
}

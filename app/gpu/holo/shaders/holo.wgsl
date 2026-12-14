// Holographic team card, after the vgpu holographic-card example: a matte
// graphite card whose foil only shows in the grazing light of the pointer.
// schaukel's version:
// - kept subtle: no foil pattern, only a soft gold sheen and glint under the
//   pointer, and a slight tilt;
// - the photo sits in a rounded square window; artwork (rgb = photo, a = lettering)
//   is drawn at runtime from the member's photo and name;
// - the background is transparent (premultiplied alpha) so the page shows through.

import { goldSheen, toGold } from "./gold.wgsl";
import { diffraction, grain } from "./optics.wgsl";
import { roundedBox, stroke } from "./shapes.wgsl";

struct Params {
  resolution: vec2f,
  tilt: vec2f,
  pointer: vec2f,
  hover: f32,
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var artwork: texture_2d<f32>;
@group(0) @binding(2) var linear: sampler;

const CARD_HALF = vec2f(0.64, 0.91);
// Screen span of the shorter canvas side; input.ts uses the same value.
const SCREEN_SPAN = 2.0;
// Photo window; artwork.ts uses the same values.
const PHOTO_CENTER = vec2f(0.0, -0.16);
const PHOTO_HALF = vec2f(0.44);
const PHOTO_RADIUS = 0.07;
// Foil starts this far outside the window.
const FRAME_GAP = 0.035;
const TINT = vec3f(0.72, 0.76, 0.8);

// The photo as matte graphite at rest; colour returns under the light.
fn photoTone(photo: vec3f, hover: f32, light: f32) -> vec3f {
  let luma = dot(photo, vec3f(0.299, 0.587, 0.114));
  let graphite = vec3f(luma) * vec3f(0.82, 0.86, 0.92);
  return mix(graphite, photo, 0.2 + 0.5 * hover + 0.3 * light) * (0.7 + 0.25 * light);
}

fn artworkAt(p: vec2f) -> vec4f {
  return textureSampleLevel(artwork, linear, clamp(p / (CARD_HALF * 2.0) + 0.5, vec2f(0), vec2f(1)), 0.0);
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  // Ray-plane intersection with the tilted card.
  let resolution = max(params.resolution, vec2f(1));
  let scale = min(resolution.y, resolution.x * 1.35);
  let screen = (uv - 0.5) * resolution / scale * SCREEN_SPAN;
  let sx = sin(params.tilt.y);
  let cx = cos(params.tilt.y);
  let sy = sin(params.tilt.x);
  let cy = cos(params.tilt.x);
  let right = vec3f(cy, 0, -sy);
  let down = vec3f(sy * sx, cx, cy * sx);
  let normal = cross(right, down);
  let eye = vec3f(0, 0, 4.5);
  let ray = normalize(vec3f(screen, -4.5));
  let hit = eye - ray * (dot(eye, normal) / dot(ray, normal));
  let p = vec2f(dot(hit, right), dot(hit, down));
  let aa = max(length(fwidth(p)), 0.0006);
  let edge = roundedBox(p, CARD_HALF, 0.055);
  let silhouette = 1.0 - smoothstep(-aa, aa, edge);
  // Drop shadow, faded out before the canvas edge so its bounds never show.
  let border = min(min(uv.x, uv.y), min(1.0 - uv.x, 1.0 - uv.y));
  let shadow = exp(-max(roundedBox(screen - vec2f(0.015, 0.035), CARD_HALF - 0.01, 0.055), 0.0) * 30.0) * 0.5 * smoothstep(0.0, 0.05, border);

  // Light: a soft band sweeping across the card around the pointer.
  let hover = clamp(params.hover, 0.0, 1.0);
  let lightCenter = params.pointer * CARD_HALF;
  let delta = p - lightCenter;
  let sweep = delta.x * 0.72 + delta.y * 0.52 + sin(p.y * 4.0 + p.x * 3.0) * 0.08;
  let glint = exp(-pow(sweep / 0.085, 2.0));
  let spotlight = exp(-dot(delta * vec2f(1.05, 0.72), delta * vec2f(1.05, 0.72)) * 2.6);
  let light = exp(-pow(sweep / 0.36, 2.0)) * spotlight * hover;
  let lightDirection = normalize(vec3f(lightCenter, 1.2) - hit);
  let viewDirection = normalize(eye - hit);
  let lightAndView = vec2f(dot(lightDirection + viewDirection, right), dot(lightDirection + viewDirection, down));
  let illumination = max(dot(normal, lightDirection), 0.0) * max(dot(normal, viewDirection), 0.0);

  let noise = grain(p + vec2f(2));
  var color = vec3f(0.062, 0.068, 0.078) + 0.008 * (0.9 - p.y);
  color += noise * (0.022 + light * 0.085);
  color += light * (vec3f(0.045) + TINT * 0.065);

  // Regions: the photo window, and the foil field outside its frame.
  let window = roundedBox(p - PHOTO_CENTER, PHOTO_HALF, PHOTO_RADIUS);
  let inside = 1.0 - smoothstep(-aa, aa, window);
  let foilField = smoothstep(FRAME_GAP - aa, FRAME_GAP + aa, window);

  let art = artworkAt(p);
  color = mix(color, photoTone(art.rgb, hover, light), inside);

  let pearlPhase = dot(lightAndView, vec2f(0.48, -0.32)) + p.y * 0.32;

  // Sheen, glint and sparkle over the whole card, the photo included.
  let pearl = goldSheen(pearlPhase);
  color += pearl * light * (0.1 * foilField + 0.04 * inside);
  color += (pearl * 0.6 + vec3f(0.4, 0.36, 0.28)) * glint * spotlight * hover * (0.05 * foilField + 0.025 * inside);
  color += pearl * pow(max(noise + 0.5, 0.0), 24.0) * glint * spotlight * hover * 0.06;

  // Frame: an always-visible outline round the window and a foil line outside it.
  color = mix(color, vec3f(0.29, 0.32, 0.36) + TINT * light * 0.16, stroke(window, 0.0012, aa * 0.65));
  let radial = normalize(p - PHOTO_CENTER + vec2f(1e-4));
  let frameTint = pearl * 0.9 + vec3f(0.12, 0.1, 0.06) + toGold(diffraction(radial, lightAndView, 1.65)) * illumination * 0.15;
  color += stroke(window - FRAME_GAP * 0.6, 0.0007, aa * 0.5) * frameTint * hover * (0.06 + light * 0.25);

  // Lettering and rim.
  color = mix(color, vec3f(0.82, 0.84, 0.87), art.a);
  let rimLight = pow(max(0.0, 1.0 - length(delta) * 0.65), 3.0) * hover;
  color = mix(color, vec3f(0.25, 0.28, 0.32) + (pearl * 0.7 + TINT * 0.3) * rimLight * 0.6, stroke(edge + 0.002, 0.0008, aa * 0.7));

  // Premultiplied: the card over its own soft shadow, transparent elsewhere.
  let alpha = silhouette + shadow * (1.0 - silhouette);
  return vec4f(color * silhouette, alpha);
}

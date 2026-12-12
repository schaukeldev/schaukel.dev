// Holographic team card, after the vgpu holographic-card example: a matte
// graphite card with a triangular engraving whose foil only shows in the
// grazing light of the pointer. Changes for Schaukel:
// - the artwork texture carries a photo (rgb, already clipped to the triangle)
//   and the lettering (a), drawn at runtime from the member's photo and name;
// - the background is transparent (premultiplied alpha) so the page shows through.

import { diffraction, grain, pearlColor } from "./optics.wgsl";
import { etchedPhase, fractalEngraving, roundedBox, segment, stroke, triangleBoundary, triangleGrooves } from "./engraving.wgsl";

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
const HALF_WIDTH = 0.38;
const OUTER_SCALE = 1.12;
const TINT = vec3f(0.72, 0.76, 0.8);

// The photo as matte graphite at rest; colour returns under the light.
fn photoTone(photo: vec3f, hover: f32, light: f32) -> vec3f {
  let luma = dot(photo, vec3f(0.299, 0.587, 0.114));
  let graphite = vec3f(luma) * vec3f(0.82, 0.86, 0.92);
  return mix(graphite, photo, 0.2 + 0.5 * hover + 0.3 * light) * (0.7 + 0.25 * light);
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  // Ray-plane intersection with the tilted card.
  let resolution = max(params.resolution, vec2f(1));
  let scale = min(resolution.y, resolution.x * 1.35);
  let screen = (uv - 0.5) * resolution / scale * 2.5;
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
  let shadow = exp(-max(roundedBox(screen - vec2f(0.025, 0.06), CARD_HALF - 0.01, 0.055), 0.0) * 22.0) * 0.6;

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

  // Triangle frame: the photo sits inside, the etched contours outside.
  let triangleHeight = HALF_WIDTH * sqrt(3.0);
  let top = vec2f(0, -triangleHeight * (2.0 / 3.0));
  let left = vec2f(-HALF_WIDTH, triangleHeight / 3.0);
  let rightCorner = vec2f(HALF_WIDTH, triangleHeight / 3.0);
  let triangleDistance = min(segment(p, top, left), min(segment(p, left, rightCorner), segment(p, rightCorner, top)));
  let inside = 1.0 - smoothstep(-aa * 1.5, -aa * 0.5, triangleBoundary(p, triangleHeight));
  let outside = smoothstep(aa * 0.5, aa * 1.5, triangleBoundary(p, triangleHeight * OUTER_SCALE));

  let art = textureSampleLevel(artwork, linear, clamp(p / (CARD_HALF * 2.0) + 0.5, vec2f(0), vec2f(1)), 0.0);
  color = mix(color, photoTone(art.rgb, hover, light), inside);

  // Foil: contours outside, a fractal inside, both revealed by the light.
  let contour = etchedPhase(p);
  let dx = dpdx(p);
  let dy = dpdy(p);
  let gradient = vec2f(dpdx(contour) * dy.y - dpdy(contour) * dx.y, dpdy(contour) * dx.x - dpdx(contour) * dy.x);
  let across = gradient / max(length(gradient), 0.00000001);
  let contours = stroke(sin(contour), 0.06, min(fwidth(contour), 1.0));
  let reveal = hover * (0.06 + 0.24 * spotlight + light * 1.15);
  let fractal = fractalEngraving(p, HALF_WIDTH, triangleHeight, aa);
  let pearlPhase = dot(lightAndView, vec2f(0.48, -0.32)) + p.y * 0.32 + contour * 0.003;
  let outerPearl = pearlColor(pearlPhase);
  let innerPearl = pearlColor(pearlPhase + dot(fractal.across, lightAndView) * 0.32 + 0.12);
  let pearl = outerPearl * outside + innerPearl * inside;
  color += pearl * light * 0.24;
  color += (pearl * 0.5 + vec3f(0.5) * (inside + outside)) * glint * spotlight * hover * 0.12;
  color += pearl * pow(max(noise + 0.5, 0.0), 24.0) * glint * spotlight * hover * 0.22;
  let outerFoil = vec3f(0.12, 0.14, 0.18) + outerPearl * 0.65 + diffraction(across, lightAndView, 1.65) * illumination * 0.12;
  // Inside, the fractal veils the photo lightly so the face stays readable.
  let innerFoil = vec3f(0.12, 0.14, 0.18) + innerPearl * 0.65 + diffraction(fractal.across, lightAndView, 1.35) * illumination * 0.12;
  color += (contours * 0.65 * outside * outerFoil + fractal.coverage * inside * innerFoil * 0.45) * reveal;

  // Outer foil edge, microdots and registration ticks.
  let s = OUTER_SCALE;
  let foilEdge = min(segment(p, top * s, left * s), min(segment(p, left * s, rightCorner * s), segment(p, rightCorner * s, top * s)));
  let foilAcross = triangleGrooves(vec3f(triangleHeight * s / 3.0 - p.y,
    (p.y + triangleHeight * s * (2.0 / 3.0) - p.x * sqrt(3.0)) * 0.5,
    (p.y + triangleHeight * s * (2.0 / 3.0) + p.x * sqrt(3.0)) * 0.5));
  let foilTint = outerPearl * 0.8 + vec3f(0.2) + diffraction(foilAcross, lightAndView, 1.65) * illumination * 0.15;
  color += stroke(foilEdge, 0.0007, aa * 0.5) * foilTint * hover * (0.12 + light * 0.5);
  let dotGrid = (fract((p + 1.0) * 20.0) - 0.5) / 20.0;
  color += stroke(length(dotGrid), 0.0008, aa * 0.4) * outside * reveal * 0.17;
  let guide = abs(p) - vec2f(0.49, 0.37);
  let horizontal = stroke(guide.y, 0.0006, aa * 0.5) * (1.0 - smoothstep(0.012, 0.017, abs(guide.x)));
  let vertical = stroke(guide.x, 0.0006, aa * 0.5) * (1.0 - smoothstep(0.012, 0.017, abs(guide.y)));
  color += max(horizontal, vertical) * hover * (0.12 + light * 0.22);

  // Always-visible triangle outline, lettering and rim.
  color = mix(color, vec3f(0.29, 0.32, 0.36) + TINT * light * 0.16, stroke(triangleDistance, 0.0012, aa * 0.65));
  color = mix(color, vec3f(0.82, 0.84, 0.87), art.a);
  let rimLight = pow(max(0.0, 1.0 - length(delta) * 0.65), 3.0) * hover;
  color = mix(color, vec3f(0.25, 0.28, 0.32) + (outerPearl * 0.7 + TINT * 0.3) * rimLight * 0.6, stroke(edge + 0.002, 0.0008, aa * 0.7));

  // Premultiplied: the card over its own soft shadow, transparent elsewhere.
  let alpha = silhouette + shadow * (1.0 - silhouette);
  return vec4f(color * silhouette, alpha);
}

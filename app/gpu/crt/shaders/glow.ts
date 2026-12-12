// From Vue Bits' CRT Warp background (MIT + Commons Clause, © 2025 David Haz; see ../LICENSE.md).

/** Bloom source: squared brightness of the picture. */
export const GLOW_SHADER = `#version 300 es
precision highp float;
uniform sampler2D uContent;
uniform vec2 uSize;
out vec4 outColor;

void main() {
  float v = texture(uContent, gl_FragCoord.xy / uSize).r;
  outColor = vec4(v * v, 0.0, 0.0, 1.0);
}`

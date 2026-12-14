// From Vue Bits' CRT Warp background (MIT + Commons Clause, © 2025 David Haz; see ../LICENSE.md).

/** Full-screen triangle. */
export const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

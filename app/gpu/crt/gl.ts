// WebGL2 helpers, after Vue Bits' CRT Warp (MIT + Commons Clause, © 2025 David Haz; see LICENSE.md).
import { VERTEX_SHADER } from "./shaders/vertex"

export type Program = {
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation | null>
}

/** A texture with a framebuffer to render into it. */
export type Target = {
  texture: WebGLTexture
  framebuffer: WebGLFramebuffer
  width: number
  height: number
}

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  console.warn("CRT shader failed to compile", gl.getShaderInfoLog(shader))
  gl.deleteShader(shader)
  return null
}

/** Links the fragment shader with the full-screen vertex shader and looks up its uniforms. */
export const createProgram = (gl: WebGL2RenderingContext, fragment: string, names: readonly string[]): Program | null => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
  const shader = compile(gl, gl.FRAGMENT_SHADER, fragment)
  const program = vertex && shader
    ? gl.createProgram()
    : null
  if (!vertex || !shader || !program) return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, shader)
  gl.bindAttribLocation(program, 0, "aPosition")
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(shader)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }

  const uniforms = Object.fromEntries(names.map(name => [
    name,
    gl.getUniformLocation(program, name),
  ]))
  return { program, uniforms }
}

export const createTarget = (gl: WebGL2RenderingContext, width: number, height: number): Target => {
  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const framebuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  gl.clearColor(0, 0, 0, 1)
  gl.clear(gl.COLOR_BUFFER_BIT)
  return { texture, framebuffer, width, height }
}

export const deleteTarget = (gl: WebGL2RenderingContext, target: Target | null) => {
  if (!target) return
  gl.deleteTexture(target.texture)
  gl.deleteFramebuffer(target.framebuffer)
}

/** One triangle covering the viewport; attribute 0. */
export const createFullscreenTriangle = (gl: WebGL2RenderingContext) => {
  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  return () => {
    gl.deleteBuffer(buffer)
    gl.deleteVertexArray(vao)
  }
}

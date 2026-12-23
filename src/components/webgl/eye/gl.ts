import { VERT } from "./glslCommon";

export function compile(gl: WebGL2RenderingContext, frag: string): WebGLProgram {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) throw new Error("shader");
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s) ?? "";
      gl.deleteShader(s);
      throw new Error(`Eye shader: ${log}`);
    }
    return s;
  };
  const p = gl.createProgram();
  if (!p) throw new Error("program");
  const v = make(gl.VERTEX_SHADER, VERT);
  const f = make(gl.FRAGMENT_SHADER, frag);
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Eye program: ${gl.getProgramInfoLog(p) ?? ""}`);
  return p;
}

export type Wrap = "repeat" | "mirror" | "clamp";
const wrapOf = (gl: WebGL2RenderingContext, w: Wrap) => (w === "repeat" ? gl.REPEAT : w === "mirror" ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);

function params(gl: WebGL2RenderingContext, s: Wrap, t: Wrap) {
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapOf(gl, s));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapOf(gl, t));
}

/** A photograph as a texture, with mipmaps. */
export function photo(gl: WebGL2RenderingContext, img: TexImageSource, s: Wrap, t: Wrap): WebGLTexture {
  const tex = gl.createTexture();
  if (!tex) throw new Error("texture");
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
  params(gl, s, t);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

/** Runs a fragment shader once into a mipmapped texture. src, when given, is read as uSrc. */
export function bake(gl: WebGL2RenderingContext, frag: string, w: number, h: number, s: Wrap, t: Wrap, src?: WebGLTexture): WebGLTexture {
  const tex = gl.createTexture();
  const fb = gl.createFramebuffer();
  if (!tex || !fb) throw new Error("texture");
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  params(gl, s, t);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const prog = compile(gl, frag);
  gl.viewport(0, 0, w, h);
  gl.useProgram(prog);
  if (src) {
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.uniform1i(gl.getUniformLocation(prog, "uSrc"), 3);
  }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.deleteProgram(prog);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
}

import { HeroGeometry, STREET_PIECES } from './nocheVivaConfig';

export interface StreetRenderer {
  resize(geom: HeroGeometry): void;
  render(
    geom: HeroGeometry,
    offsets: readonly number[],
    pan: number,
    nightAmount: number
  ): void;
  destroy(): void;
}

const VERTEX_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 a_uv;

uniform vec2 u_viewport;
uniform vec3 u_plate;
uniform float u_offset;
uniform float u_pan;

out vec2 v_uv;

void main() {
  float u = a_uv.x;
  float v = a_uv.y;
  float W = u_viewport.x;
  float H = u_viewport.y;
  float px = u_plate.x;
  float pw = u_plate.y;
  float ph = u_plate.z;

  float xf = px + u * pw;
  float d = (xf - W * 0.5) / W;
  float ad = abs(d);
  float r = min(0.32, 0.022 + 1.02 * ad * sqrt(ad));

  float x = xf + u_offset;
  float y = v * ph - u_pan * r * H;

  float ndcX = (x / W) * 2.0 - 1.0;
  float ndcY = 1.0 - (y / H) * 2.0;

  gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
  v_uv = vec2(u, v);
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;

uniform sampler2D u_day;
uniform sampler2D u_night;
uniform float u_nightAmount;

out vec4 fragColor;

void main() {
  float u = v_uv.x;
  float um = u < 0.0 ? -u : (u > 1.0 ? 2.0 - u : u);
  float nu = clamp(um + 0.0016 * clamp((0.87 - um) / 0.37, 0.0, 1.0), 0.0, 1.0);

  vec4 dayCol = texture(u_day, vec2(um, v_uv.y));
  vec4 nightCol = texture(u_night, vec2(nu, v_uv.y));
  fragColor = mix(dayCol, nightCol, u_nightAmount);
}
`;

const STRIP_COLS = 48;
const VERTS_PER_PIECE = (STRIP_COLS + 1) * 2;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function uploadTexture(
  gl: WebGL2RenderingContext,
  img: HTMLImageElement
): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  );
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function createWebGL2Renderer(
  container: HTMLElement,
  dayImg: HTMLImageElement,
  nightImg: HTMLImageElement,
  initialGeom: HeroGeometry
): StreetRenderer | null {
  const canvas = document.createElement('canvas');
  canvas.className = 'street-gl';
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const dayTex = uploadTexture(gl, dayImg);
  const nightTex = uploadTexture(gl, nightImg);
  if (!dayTex || !nightTex) {
    if (dayTex) gl.deleteTexture(dayTex);
    if (nightTex) gl.deleteTexture(nightTex);
    gl.deleteProgram(program);
    return null;
  }

  // Build vertex data for all 8 pieces in one buffer (each piece = 48 cols x 2 rows)
  const totalVerts = STREET_PIECES.length * VERTS_PER_PIECE;
  const vertexData = new Float32Array(totalVerts * 2);
  let ptr = 0;
  for (const piece of STREET_PIECES) {
    const uSpan = piece.meshU1 - piece.meshU0;
    for (let i = 0; i <= STRIP_COLS; i++) {
      const u = piece.meshU0 + (i / STRIP_COLS) * uSpan;
      // Top row (v = 0)
      vertexData[ptr++] = u;
      vertexData[ptr++] = 0;
      // Bottom row (v = 1)
      vertexData[ptr++] = u;
      vertexData[ptr++] = 1;
    }
  }

  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, vertexData, gl.STATIC_DRAW);

  const aUv = gl.getAttribLocation(program, 'a_uv');
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const uViewport = gl.getUniformLocation(program, 'u_viewport');
  const uPlate = gl.getUniformLocation(program, 'u_plate');
  const uOffset = gl.getUniformLocation(program, 'u_offset');
  const uPan = gl.getUniformLocation(program, 'u_pan');
  const uDay = gl.getUniformLocation(program, 'u_day');
  const uNight = gl.getUniformLocation(program, 'u_night');
  const uNightAmount = gl.getUniformLocation(program, 'u_nightAmount');

  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, dayTex);
  gl.uniform1i(uDay, 0);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, nightTex);
  gl.uniform1i(uNight, 1);

  container.replaceChildren(canvas);

  const resize = (geom: HeroGeometry) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, Math.round(geom.W * dpr));
    const ch = Math.max(1, Math.round(geom.H * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
  };

  resize(initialGeom);

  const render = (
    geom: HeroGeometry,
    offsets: readonly number[],
    pan: number,
    nightAmount: number
  ) => {
    if (gl.isContextLost()) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(uViewport, geom.W, geom.H);
    gl.uniform3f(uPlate, geom.px, geom.pw, geom.ph);
    gl.uniform1f(uPan, pan);
    gl.uniform1f(uNightAmount, nightAmount);

    for (let i = 0; i < STREET_PIECES.length; i++) {
      gl.uniform1f(uOffset, offsets[i]);
      gl.drawArrays(gl.TRIANGLE_STRIP, i * VERTS_PER_PIECE, VERTS_PER_PIECE);
    }

    gl.bindVertexArray(null);
  };

  const destroy = () => {
    gl.deleteTexture(dayTex);
    gl.deleteTexture(nightTex);
    gl.deleteBuffer(vbo);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    canvas.remove();
  };

  return { resize, render, destroy };
}

function drawPieceCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  meshU0: number,
  meshU1: number,
  widthPx: number,
  heightPx: number,
  dpr: number,
  isNight: boolean
) {
  const cw = Math.max(1, Math.round(widthPx * dpr));
  const ch = Math.max(1, Math.round(heightPx * dpr));
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const uSpan = meshU1 - meshU0;
  const uMid = Math.max(0, Math.min(1, (meshU0 + meshU1) * 0.5));
  const shiftU = isNight
    ? 0.0016 * Math.max(0, Math.min(1, (0.87 - uMid) / 0.37))
    : 0;

  const drawSegment = (
    segU0: number,
    segU1: number,
    srcU0: number,
    srcU1: number,
    flipX: boolean
  ) => {
    const dx = ((segU0 - meshU0) / uSpan) * cw;
    const dw = ((segU1 - segU0) / uSpan) * cw;
    if (dw <= 0) return;

    const sx0 = Math.max(0, Math.min(1, srcU0 + shiftU)) * iw;
    const sx1 = Math.max(0, Math.min(1, srcU1 + shiftU)) * iw;
    const sw = Math.max(1, sx1 - sx0);

    ctx.save();
    if (flipX) {
      ctx.translate(dx + dw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, sx0, 0, sw, ih, 0, 0, dw, ch);
    } else {
      ctx.drawImage(img, sx0, 0, sw, ih, dx, 0, dw, ch);
    }
    ctx.restore();
  };

  if (meshU0 < 0) {
    drawSegment(meshU0, 0, 0, -meshU0, true);
    drawSegment(0, Math.min(1, meshU1), 0, Math.min(1, meshU1), false);
  } else if (meshU1 > 1) {
    drawSegment(meshU0, 1, meshU0, 1, false);
    drawSegment(1, meshU1, 2 - meshU1, 1, true);
  } else {
    drawSegment(meshU0, meshU1, meshU0, meshU1, false);
  }
}

function createCanvas2DFallbackRenderer(
  container: HTMLElement,
  dayImg: HTMLImageElement,
  nightImg: HTMLImageElement,
  initialGeom: HeroGeometry
): StreetRenderer {
  const fragment = document.createDocumentFragment();
  const pieceEls: {
    wrap: HTMLDivElement;
    dayCanvas: HTMLCanvasElement;
    nightCanvas: HTMLCanvasElement;
  }[] = [];

  for (const piece of STREET_PIECES) {
    const wrap = document.createElement('div');
    wrap.className = 'piece-2d';
    wrap.dataset.piece = piece.id;

    const dayCanvas = document.createElement('canvas');
    const nightCanvas = document.createElement('canvas');
    nightCanvas.style.opacity = '0';

    wrap.appendChild(dayCanvas);
    wrap.appendChild(nightCanvas);
    fragment.appendChild(wrap);
    pieceEls.push({ wrap, dayCanvas, nightCanvas });
  }

  container.replaceChildren(fragment);

  const resize = (geom: HeroGeometry) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let i = 0; i < STREET_PIECES.length; i++) {
      const piece = STREET_PIECES[i];
      const { wrap, dayCanvas, nightCanvas } = pieceEls[i];
      const left = geom.px + piece.meshU0 * geom.pw;
      const width = (piece.meshU1 - piece.meshU0) * geom.pw;
      wrap.style.left = `${left}px`;
      wrap.style.top = '0px';
      wrap.style.width = `${width}px`;
      wrap.style.height = `${geom.ph}px`;

      drawPieceCanvas(
        dayCanvas,
        dayImg,
        piece.meshU0,
        piece.meshU1,
        width,
        geom.ph,
        dpr,
        false
      );
      drawPieceCanvas(
        nightCanvas,
        nightImg,
        piece.meshU0,
        piece.meshU1,
        width,
        geom.ph,
        dpr,
        true
      );
    }
  };

  resize(initialGeom);

  const render = (
    geom: HeroGeometry,
    offsets: readonly number[],
    pan: number,
    nightAmount: number
  ) => {
    const nightOpacity = String(nightAmount);
    for (let i = 0; i < pieceEls.length; i++) {
      const { wrap, nightCanvas } = pieceEls[i];
      const riseY = -pan * geom.pieces[i].rCenter * geom.H;
      wrap.style.transform = `translate3d(${offsets[i]}px, ${riseY}px, 0)`;
      nightCanvas.style.opacity = nightOpacity;
    }
  };

  const destroy = () => {
    container.replaceChildren();
  };

  return { resize, render, destroy };
}

export function createStreetRenderer(
  container: HTMLElement,
  dayImg: HTMLImageElement,
  nightImg: HTMLImageElement,
  initialGeom: HeroGeometry
): StreetRenderer {
  const glRenderer = createWebGL2Renderer(
    container,
    dayImg,
    nightImg,
    initialGeom
  );
  if (glRenderer) return glRenderer;
  return createCanvas2DFallbackRenderer(
    container,
    dayImg,
    nightImg,
    initialGeom
  );
}

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BrandConfig, BrandItem, hexToRgba, mixHex } from '../brands';

export interface PackState {
  x: number;
  y: number;
  h: number;
  rz: number;
  ry: number;
  rx: number;
  z: number;
  op: number;
  sx: number;
  sy: number;
  shadow: number;
}

interface PackSlotMesh {
  group: THREE.Group;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  wallMat: THREE.MeshPhysicalMaterial | null;
  wallMesh: THREE.Mesh | null;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  shadowMesh: THREE.Mesh;
  shadowMat: THREE.MeshBasicMaterial;
  itemIdx: number;
  slotIndex: number;
}

interface BrandTexturePair {
  front: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxW && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildPackGeometries(brand: BrandConfig, bh: number) {
  const isLathe = brand.shape.prof === 'lathe';
  const segX = isLathe ? 72 : 30;
  const segY = isLathe ? 120 : 64;

  const frontGeo = new THREE.PlaneGeometry(1, bh, segX, segY);
  const pos = frontGeo.attributes.position as THREE.BufferAttribute;
  const uv = frontGeo.attributes.uv as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    let x = pos.getX(i);
    let z = 0;

    if (brand.shape.prof === 'lathe') {
      const prof = brand.shape.profile;
      const t = clamp((1 - v) * (prof.length - 1), 0, prof.length - 1);
      const i0 = Math.floor(t);
      const i1 = Math.min(prof.length - 1, i0 + 1);
      const f = t - i0;
      const r = 0.98 * (prof[i0] * (1 - f) + prof[i1] * f);
      let ux = u - 0.5;
      if (Math.abs(ux) > r) {
        ux = Math.sign(ux) * r;
        x = ux;
        uv.setX(i, 0.5 + ux);
      }
      z = Math.sqrt(Math.max(0, r * r - ux * ux)) + 0.002;
      pos.setX(i, x);
    } else if (brand.shape.prof === 'box') {
      z = brand.shape.depth / 2;
    } else {
      const ex = Math.abs(2 * u - 1);
      const top = 1 - v;
      const bottom = v;
      const { crTop, crBot, puff } = brand.shape;
      const inSeal = (crTop > 0 && top < crTop) || (crBot > 0 && bottom < crBot);
      if (inSeal) {
        z = 0.006 + 0.006 * Math.abs(Math.sin(u * Math.PI * 34));
      } else {
        const ev = Math.min(top - crTop, bottom - crBot);
        const across = Math.pow(Math.max(0, 1 - Math.pow(ex, 2.6)), 0.62);
        const along = Math.pow(clamp(ev / 0.11, 0, 1), 0.7);
        z = 0.012 + puff * across * along + 0.004 * Math.sin(23 * u + 31 * v) * across;
      }
    }
    pos.setZ(i, z);
  }
  pos.needsUpdate = true;
  uv.needsUpdate = true;
  frontGeo.computeVertexNormals();

  // Back surface: clone, negate z, mirror u, reverse triangle winding
  const backGeo = frontGeo.clone();
  const bPos = backGeo.attributes.position as THREE.BufferAttribute;
  const bUv = backGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < bPos.count; i++) {
    bPos.setZ(i, -bPos.getZ(i));
    bUv.setX(i, 1 - bUv.getX(i));
  }
  bPos.needsUpdate = true;
  bUv.needsUpdate = true;

  const idx = backGeo.index;
  if (idx) {
    const arr = idx.array as Uint16Array | Uint32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    idx.needsUpdate = true;
  }
  backGeo.computeVertexNormals();

  let wallGeo: THREE.BoxGeometry | null = null;
  if (brand.shape.prof === 'box') {
    wallGeo = new THREE.BoxGeometry(0.9821, bh * 0.9889, brand.shape.depth);
  }

  return { frontGeo, backGeo, wallGeo };
}

function createShadowTexture(mode: 'pool' | 'bar'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  if (mode === 'pool') {
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 2, 0, 0);
    const g = ctx.createRadialGradient(64, 88, 4, 64, 88, 40);
    g.addColorStop(0, 'rgba(30,18,40,.55)');
    g.addColorStop(0.55, 'rgba(30,18,40,.22)');
    g.addColorStop(1, 'rgba(30,18,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  } else {
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.setTransform(1, 0, 0, 2, 0, 0);
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 54);
    g.addColorStop(0, 'rgba(30,18,40,.55)');
    g.addColorStop(0.55, 'rgba(30,18,40,.22)');
    g.addColorStop(1, 'rgba(30,18,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildItemTextures(
  brand: BrandConfig,
  item: BrandItem,
  itemIndex: number,
  img: HTMLImageElement,
  bh: number,
  maxAnisotropy: number
): BrandTexturePair {
  const [bx, by, bw, bhPx] = item.box;
  const cw = Math.round((bw + 8) * 1.5 * 0.75);
  const ch = Math.round(cw * bh);
  const scale = img.naturalWidth / brand.sheetW;
  const sx = (bx - 4) * scale;
  const sy = (by - 4) * scale;
  const sw = (bw + 8) * scale;
  const sh = (bhPx + 8) * scale;

  // Front canvas
  const fCanvas = document.createElement('canvas');
  fCanvas.width = cw;
  fCanvas.height = ch;
  const fCtx = fCanvas.getContext('2d')!;
  fCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);

  const frontTex = new THREE.CanvasTexture(fCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = Math.min(8, maxAnisotropy);

  // Back canvas
  const bCanvas = document.createElement('canvas');
  bCanvas.width = cw;
  bCanvas.height = ch;
  const ctx = bCanvas.getContext('2d')!;

  // 1. Mirrored crop gives alpha silhouette & shading
  ctx.save();
  ctx.translate(cw, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  ctx.restore();

  // 2. source-atop tint & seal bands
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const sealH = ch * 0.075;
  ctx.fillStyle = hexToRgba(item.color, 0.9);
  ctx.fillRect(0, sealH, cw, ch - sealH * 2);
  ctx.fillStyle = hexToRgba(item.color, 0.35);
  ctx.fillRect(0, 0, cw, sealH);
  ctx.fillRect(0, ch - sealH, cw, sealH);

  // 3. Horizontal sheen gradient
  const sheen = ctx.createLinearGradient(0, 0, cw, 0);
  sheen.addColorStop(0, 'rgba(0,0,0,0.10)');
  sheen.addColorStop(0.28, 'rgba(255,255,255,0.14)');
  sheen.addColorStop(0.5, 'rgba(0,0,0,0)');
  sheen.addColorStop(0.8, 'rgba(0,0,0,0.04)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.14)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, sealH, cw, ch - sealH * 2);

  // 4. Typography & info panel
  const ink = mixHex(item.color, brand.ink, 0.78);
  const W = cw;
  const H = ch;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `400 ${Math.round(0.085 * W)}px "Archivo Black", sans-serif`;
  ctx.fillText(brand.name, W * 0.5, H * 0.15);

  ctx.font = `500 ${Math.round(0.042 * W)}px "DM Mono", monospace`;
  ctx.fillText(`${item.name.toUpperCase()} · ${brand.back.unit}`, W * 0.5, H * 0.185);

  // Info panel
  const px0 = W * brand.back.panelX[0];
  const px1 = W * brand.back.panelX[1];
  const py0 = H * brand.back.panelY[0];
  const py1 = H * brand.back.panelY[1];
  const pw = px1 - px0;
  const ph = py1 - py0;

  roundRectPath(ctx, px0, py0, pw, ph, 0.03 * W);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fill();

  const padX = pw * 0.075;
  const innerLeft = px0 + padX;
  const innerRight = px1 - padX;
  let curY = py0 + H * 0.032;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = brand.ink;
  ctx.font = `400 ${Math.round(0.058 * W)}px "Archivo Black", sans-serif`;
  ctx.fillText(brand.back.panelTitle, innerLeft, curY);

  curY += H * 0.023;
  ctx.fillStyle = hexToRgba(brand.ink, 0.72);
  ctx.font = `400 ${Math.round(0.032 * W)}px "DM Mono", monospace`;
  ctx.fillText(brand.back.panelSub, innerLeft, curY);

  curY += H * 0.012;
  ctx.fillStyle = brand.ink;
  ctx.fillRect(innerLeft, curY, innerRight - innerLeft, Math.max(1.5, H * 0.0028));

  const rowGap = H * 0.034;
  curY += rowGap * 0.88;
  brand.back.rows.forEach(([label, val], rIdx) => {
    const weight = rIdx < 2 ? 500 : 400;
    ctx.font = `${weight} ${Math.round(0.033 * W)}px "DM Mono", monospace`;
    ctx.fillStyle = brand.ink;
    ctx.textAlign = 'left';
    ctx.fillText(label, innerLeft, curY);
    ctx.textAlign = 'right';
    ctx.fillText(val, innerRight, curY);

    ctx.fillStyle = hexToRgba(brand.ink, 0.16);
    ctx.fillRect(innerLeft, curY + H * 0.009, innerRight - innerLeft, 1);
    curY += rowGap;
  });

  if (brand.back.hasIngredientsAndBarcode) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `500 ${Math.round(0.036 * W)}px "DM Mono", monospace`;
    ctx.fillText('INGREDIENTS', W * 0.5, H * 0.62);

    if (item.ingredients) {
      ctx.font = `400 ${Math.round(0.034 * W)}px "DM Mono", monospace`;
      const lines = wrapTextLines(ctx, item.ingredients, W * 0.7);
      const lineH = H * 0.022;
      lines.forEach((line, idx) => {
        ctx.fillText(line, W * 0.5, H * 0.648 + idx * lineH);
      });
    }

    // Barcode on white rounded card at 73.5% height
    const bcW = W * 0.56;
    const bcH = H * 0.105;
    const bcX = (W - bcW) * 0.5;
    const bcY = H * 0.735;
    roundRectPath(ctx, bcX, bcY, bcW, bcH, 0.02 * W);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();

    // Seeded random bars
    let seed = (itemIndex + 1) * 9301 + brand.name.charCodeAt(0) * 49297;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    ctx.fillStyle = brand.ink;
    let bxCur = bcX + bcW * 0.08;
    const bxEnd = bcX + bcW * 0.92;
    const barTop = bcY + bcH * 0.14;
    const barH = bcH * 0.58;
    while (bxCur < bxEnd) {
      const bwBar = Math.max(1.2, (1 + Math.floor(rand() * 3)) * (W * 0.0045));
      if (bxCur + bwBar <= bxEnd) {
        ctx.fillRect(bxCur, barTop, bwBar, barH);
      }
      bxCur += bwBar + (1 + Math.floor(rand() * 2.6)) * (W * 0.0045);
    }

    ctx.fillStyle = brand.ink;
    ctx.font = `400 ${Math.round(0.028 * W)}px "DM Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(
      `5 060${itemIndex + 1}4 880${(itemIndex + 3) * 112}`.slice(0, 15),
      W * 0.5,
      bcY + bcH * 0.89
    );
  }

  // Footer text
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.font = `500 ${Math.round(0.034 * W)}px "DM Mono", monospace`;
  ctx.fillText(brand.back.footer, W * 0.5, H * brand.back.footerY);

  ctx.restore();

  const backTex = new THREE.CanvasTexture(bCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = Math.min(8, maxAnisotropy);

  return { front: frontTex, back: backTex };
}

export class PackEngine {
  public readonly isSoftwareGl: boolean;
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget;
  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();

  private brand: BrandConfig | null = null;
  private bh = 2.085;
  private frontGeo: THREE.BufferGeometry | null = null;
  private backGeo: THREE.BufferGeometry | null = null;
  private wallGeo: THREE.BoxGeometry | null = null;
  private shadowGeo: THREE.PlaneGeometry | null = null;
  private shadowTex: THREE.CanvasTexture | null = null;
  private textures: BrandTexturePair[] = [];
  private pool: PackSlotMesh[] = [];
  private traveller: PackSlotMesh | null = null;
  private hiddenMat = new THREE.MeshBasicMaterial({ visible: false });

  private vw = window.innerWidth;
  private vh = window.innerHeight;
  private loadToken = 0;
  private ready = false;
  private onReadyCb?: () => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(-0.6, 0.9, 1.4);
    this.scene.add(key);

    this.camera = new THREE.PerspectiveCamera(45, 1, 10, 10000);
    this.resize(window.innerWidth, window.innerHeight);
  }

  public resize(vw: number, vh: number) {
    this.vw = Math.max(1, vw);
    this.vh = Math.max(1, vh);
    const dpr = window.devicePixelRatio || 1;
    const pr = this.isSoftwareGl ? 1 : vw < 820 ? Math.min(dpr, 1.75) : Math.min(dpr, 2);
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(this.vw, this.vh, false);
    this.canvas.style.height = `${this.vh}px`;

    const D = clamp(1500 * Math.min(this.vw / 1440, this.vh / 900), 1000, 2200);
    const fov = 2 * Math.atan(this.vh / 2 / D) * (180 / Math.PI);
    this.camera.fov = fov;
    this.camera.aspect = this.vw / this.vh;
    this.camera.near = 10;
    this.camera.far = 4 * D;
    this.camera.position.set(0, 0, D);
    this.camera.updateProjectionMatrix();
  }

  public isReady(): boolean {
    return this.ready;
  }

  private clearBrandResources() {
    for (const slot of [...this.pool, ...(this.traveller ? [this.traveller] : [])]) {
      this.scene.remove(slot.group);
      this.scene.remove(slot.shadowMesh);
      slot.frontMat.dispose();
      slot.backMat.dispose();
      slot.wallMat?.dispose();
      slot.shadowMat.dispose();
    }
    this.pool = [];
    this.traveller = null;

    this.frontGeo?.dispose();
    this.backGeo?.dispose();
    this.wallGeo?.dispose();
    this.shadowGeo?.dispose();
    this.shadowTex?.dispose();
    this.frontGeo = null;
    this.backGeo = null;
    this.wallGeo = null;
    this.shadowGeo = null;
    this.shadowTex = null;

    for (const pair of this.textures) {
      pair.front.dispose();
      pair.back.dispose();
    }
    this.textures = [];
    this.ready = false;
  }

  private createSlotMesh(slotIndex: number): PackSlotMesh {
    const frontMat = new THREE.MeshPhysicalMaterial({
      transparent: true,
      alphaTest: 0.5,
      roughness: 0.45,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.42,
    });
    const backMat = new THREE.MeshPhysicalMaterial({
      transparent: true,
      alphaTest: 0.5,
      roughness: 0.45,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.42,
    });

    const group = new THREE.Group();
    group.rotation.order = 'ZYX';
    group.visible = false;

    const frontMesh = new THREE.Mesh(this.frontGeo!, frontMat);
    const backMesh = new THREE.Mesh(this.backGeo!, backMat);
    group.add(frontMesh);
    group.add(backMesh);

    let wallMat: THREE.MeshPhysicalMaterial | null = null;
    let wallMesh: THREE.Mesh | null = null;
    if (this.wallGeo) {
      wallMat = new THREE.MeshPhysicalMaterial({
        roughness: 0.7,
        metalness: 0,
        envMapIntensity: 0.3,
        transparent: true,
      });
      wallMesh = new THREE.Mesh(this.wallGeo, [
        wallMat,
        wallMat,
        wallMat,
        wallMat,
        this.hiddenMat,
        this.hiddenMat,
      ]);
      group.add(wallMesh);
    }

    const shadowMat = new THREE.MeshBasicMaterial({
      map: this.shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    });
    const shadowMesh = new THREE.Mesh(this.shadowGeo!, shadowMat);
    shadowMesh.renderOrder = -1;
    shadowMesh.visible = false;

    this.scene.add(shadowMesh);
    this.scene.add(group);

    return {
      group,
      frontMat,
      backMat,
      wallMat,
      wallMesh,
      frontMesh,
      backMesh,
      shadowMesh,
      shadowMat,
      itemIdx: -1,
      slotIndex,
    };
  }

  public async loadBrand(brand: BrandConfig, onReady?: () => void) {
    const token = ++this.loadToken;
    this.onReadyCb = onReady;
    this.clearBrandResources();
    this.brand = brand;

    const firstBox = brand.items[0].box;
    this.bh = (firstBox[3] + 8) / (firstBox[2] + 8);

    const { frontGeo, backGeo, wallGeo } = buildPackGeometries(brand, this.bh);
    this.frontGeo = frontGeo;
    this.backGeo = backGeo;
    this.wallGeo = wallGeo;
    this.shadowGeo = new THREE.PlaneGeometry(1.25, 1.04 * this.bh);
    this.shadowTex = createShadowTexture(brand.shadowMode);

    // Create 11 pool meshes + 1 traveller
    for (let i = 0; i < 11; i++) {
      this.pool.push(this.createSlotMesh(i));
    }
    this.traveller = this.createSlotMesh(-1);

    // Load fonts and pack sprite sheet in parallel
    const fontPromise = Promise.allSettled([
      document.fonts.load('400 32px "Archivo Black"'),
      document.fonts.load('400 18px "DM Mono"'),
      document.fonts.load('500 18px "DM Mono"'),
      document.fonts.load('700 18px "Inter"'),
    ]);

    const imgPromise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = brand.packSheet;
    });

    try {
      const [, img] = await Promise.all([fontPromise, imgPromise]);
      if (token !== this.loadToken) return;

      const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
      this.textures = brand.items.map((item, idx) =>
        buildItemTextures(brand, item, idx, img, this.bh, maxAniso)
      );
      this.ready = true;
      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }
      this.onReadyCb?.();
    } catch (err) {
      console.error('Failed to load pack sheet for', brand.name, err);
    }
  }

  private applyStateToSlot(slot: PackSlotMesh, itemIdx: number, state: PackState, arcIndex?: number) {
    if (!this.ready || !this.brand || state.op <= 0.01) {
      slot.group.visible = false;
      slot.shadowMesh.visible = false;
      return;
    }

    const modIdx = ((itemIdx % 5) + 5) % 5;
    if (slot.itemIdx !== modIdx) {
      const pair = this.textures[modIdx];
      if (!pair) return;
      slot.frontMat.map = pair.front;
      slot.backMat.map = pair.back;
      slot.frontMat.needsUpdate = true;
      slot.backMat.needsUpdate = true;
      if (slot.wallMat) {
        const wallHex = mixHex(this.brand.items[modIdx].color, this.brand.ink, 0.14);
        slot.wallMat.color.set(wallHex);
      }
      slot.itemIdx = modIdx;
    }

    slot.group.userData.arcIndex = arcIndex;
    slot.frontMesh.userData.arcIndex = arcIndex;
    slot.backMesh.userData.arcIndex = arcIndex;

    const unitScale = state.h / this.bh;
    slot.group.position.set(state.x - this.vw / 2, this.vh / 2 - state.y, state.z);
    slot.group.scale.set(unitScale * state.sx, unitScale * state.sy, unitScale);
    slot.group.rotation.set(
      (state.rx * Math.PI) / 180,
      (state.ry * Math.PI) / 180,
      (-state.rz * Math.PI) / 180
    );
    slot.frontMat.opacity = state.op;
    slot.backMat.opacity = state.op;
    if (slot.wallMat) {
      slot.wallMat.opacity = state.op;
    }
    slot.group.visible = true;

    // Shadow plane
    const yOff = this.brand.shadowMode === 'pool' ? 0.32 * state.h : 0.05 * state.h;
    const ryRad = (state.ry * Math.PI) / 180;
    const widthFactor = Math.max(0.3, Math.abs(Math.cos(ryRad)));

    slot.shadowMesh.position.set(
      state.x - this.vw / 2,
      this.vh / 2 - (state.y + yOff),
      state.z - 0.32 * state.h
    );
    slot.shadowMesh.scale.set(unitScale * widthFactor * state.sx, unitScale * state.sy, 1);
    slot.shadowMesh.rotation.set(0, 0, (-state.rz * Math.PI) / 180);
    slot.shadowMat.opacity = 0.5 * state.op * state.shadow;
    slot.shadowMesh.visible = slot.shadowMat.opacity > 0.005;
  }

  public updatePoolSlot(poolIdx: number, itemIdx: number, state: PackState, arcIndex: number) {
    const slot = this.pool[poolIdx];
    if (!slot) return;
    this.applyStateToSlot(slot, itemIdx, state, arcIndex);
  }

  public hidePoolSlot(poolIdx: number) {
    const slot = this.pool[poolIdx];
    if (!slot) return;
    slot.group.visible = false;
    slot.shadowMesh.visible = false;
  }

  public updateTraveller(itemIdx: number, state: PackState, arcIndex: number) {
    if (!this.traveller) return;
    this.applyStateToSlot(this.traveller, itemIdx, state, arcIndex);
  }

  public raycastArc(clientX: number, clientY: number): number | null {
    if (!this.ready) return null;
    this.ndc.x = (clientX / this.vw) * 2 - 1;
    this.ndc.y = -(clientY / this.vh) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const targets: THREE.Object3D[] = [];
    for (const s of this.pool) {
      if (s.group.visible) targets.push(s.frontMesh, s.backMesh);
    }
    if (this.traveller && this.traveller.group.visible) {
      targets.push(this.traveller.frontMesh, this.traveller.backMesh);
    }

    const hits = this.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const arcIdx = hits[0].object.userData.arcIndex;
      if (typeof arcIdx === 'number') return arcIdx;
    }
    return null;
  }

  public render() {
    this.renderer.render(this.scene, this.camera);
  }

  public afterDraw(cb: () => void): number {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      return window.setTimeout(cb, 80);
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    let timer = 0;
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        timer = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        timer = window.setTimeout(cb, 80);
      }
    };
    timer = window.setTimeout(poll, 5);
    return timer;
  }

  public dispose() {
    this.loadToken++;
    this.clearBrandResources();
    this.hiddenMat.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
  }
}

import * as THREE from 'three';

export interface CanvasHoverState {
  isOpenStudioHovered: boolean;
  isReadPaperHovered: boolean;
  isNavLinksHovered: boolean;
  isSignInHovered: boolean;
}

export class PanelTextureManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public texture: THREE.CanvasTexture;

  public width: number = 1000;
  public height: number = 600;
  public S: number = 1;
  public hoverState: CanvasHoverState = {
    isOpenStudioHovered: false,
    isReadPaperHovered: false,
    isNavLinksHovered: false,
    isSignInHovered: false,
  };

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 2048;
    this.canvas.height = 1200;
    this.ctx = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    // Immediately render once initialized
    this.render();

    // Re-render when fonts are loaded
    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        this.render();
      });
    }
  }

  public resize(panelWidth: number, panelHeight: number, S: number) {
    this.width = panelWidth;
    this.height = panelHeight;
    this.S = S;

    const dpr = Math.min(window.devicePixelRatio || 2, 2.5);
    const targetW = Math.max(512, Math.round(panelWidth * dpr));
    const targetH = Math.max(300, Math.round(panelHeight * dpr));

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.render();
  }

  public updateHover(newHover: Partial<CanvasHoverState>) {
    let changed = false;
    for (const key of Object.keys(newHover) as (keyof CanvasHoverState)[]) {
      if (this.hoverState[key] !== newHover[key]) {
        this.hoverState[key] = newHover[key]!;
        changed = true;
      }
    }
    if (changed) {
      this.render();
    }
  }

  public getActionLayout() {
    const s = Math.max(this.S, 0.45);
    const eyebrowY = this.height * 0.135;
    const eyebrowSize = Math.max(10, 11 * s);
    const headlineSize = Math.max(28, Math.min(this.width * 0.078, this.height * 0.20));
    const headlineY = eyebrowY + eyebrowSize + Math.max(16, 26 * s);
    const headlineLeading = headlineSize * 0.97;
    const subY = headlineY + headlineLeading * 2 + Math.max(16, 28 * s);
    const subLeading = Math.max(11, 14.2 * s) * 1.5;
    const ctaY = subY + subLeading * 2 + Math.max(20, 36 * s);

    const headlineX = this.width * 0.052;
    const pillW = Math.max(90, 116 * s);
    const pillH = Math.max(32, 40 * s);

    const pillX = headlineX;
    const readPaperX = pillX + pillW + Math.max(18, 28 * s);
    const readPaperW = 140 * s;

    return {
      openStudio: {
        x0: pillX / this.width,
        x1: (pillX + pillW) / this.width,
        y0: ctaY / this.height,
        y1: (ctaY + pillH) / this.height,
      },
      readPaper: {
        x0: (readPaperX - 10) / this.width,
        x1: (readPaperX + readPaperW + 25) / this.width,
        y0: (ctaY - 8) / this.height,
        y1: (ctaY + pillH + 8) / this.height,
      },
    };
  }

  public render() {
    const { ctx, canvas, width, height, S, hoverState } = this;
    const cw = canvas.width;
    const ch = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, cw, ch);

    // Scale drawing coordinates to virtual panel px [0..width, 0..height]
    const scaleX = cw / width;
    const scaleY = ch / height;
    ctx.scale(scaleX, scaleY);

    const s = Math.max(S, 0.45);

    // 1. Eyebrow "REAL-TIME MATERIAL STUDIO": 11·S px, tracking .2em, 38% white, at 13.5% height
    const eyebrowY = height * 0.135;
    const eyebrowX = width * 0.052;
    const eyebrowSize = Math.max(10, 11 * s);
    ctx.font = `500 ${eyebrowSize}px "Inter", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.letterSpacing = '0.22em';
    ctx.textBaseline = 'top';
    ctx.fillText('REAL-TIME MATERIAL STUDIO', eyebrowX, eyebrowY);
    ctx.letterSpacing = '0px';

    // 2. Headline "Designed / in glass.": Inter 500, min(7.8% W, 20% H), tracking -.045em, leading .97, #dcdce0 -> #bdbdc3 gradient
    const headlineSize = Math.max(28, Math.min(width * 0.078, height * 0.20));
    const headlineY = eyebrowY + eyebrowSize + Math.max(16, 26 * s);
    const headlineLeading = headlineSize * 0.97;
    const headlineX = width * 0.052;

    ctx.font = `500 ${headlineSize}px "Inter", sans-serif`;
    ctx.letterSpacing = '-0.045em';
    ctx.textBaseline = 'top';

    const grad = ctx.createLinearGradient(0, headlineY, 0, headlineY + headlineLeading * 2);
    grad.addColorStop(0, '#dcdce0');
    grad.addColorStop(1, '#bdbdc3');
    ctx.fillStyle = grad;

    ctx.fillText('Designed', headlineX, headlineY);
    ctx.fillText('in glass.', headlineX, headlineY + headlineLeading);
    ctx.letterSpacing = '0px';

    // 3. Two-line sub "Author dispersion, transmission, and refraction in the browser. Live / previews, real materials.": 55% white
    const subY = headlineY + headlineLeading * 2 + Math.max(16, 28 * s);
    const subSize = Math.max(11, 14.2 * s);
    const subLeading = subSize * 1.5;

    ctx.font = `400 ${subSize}px "Inter", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.letterSpacing = '-0.015em';
    ctx.fillText('Author dispersion, transmission, and refraction in the browser. Live', headlineX, subY);
    ctx.fillText('previews, real materials.', headlineX, subY + subLeading);
    ctx.letterSpacing = '0px';

    // 4. CTAs row
    const ctaY = subY + subLeading * 2 + Math.max(20, 36 * s);

    // "Open studio" light pill (116·S x 40·S, radius 6·S). Turns green #36d67e on hover
    const pillW = Math.max(90, 116 * s);
    const pillH = Math.max(32, 40 * s);
    const pillRadius = Math.max(4, 6 * s);
    const pillX = headlineX;

    ctx.beginPath();
    ctx.roundRect(pillX, ctaY, pillW, pillH, pillRadius);
    ctx.fillStyle = hoverState.isOpenStudioHovered ? '#36d67e' : '#f0f0f3';
    ctx.fill();

    ctx.font = `500 ${Math.max(11, 13 * s)}px "Inter", sans-serif`;
    ctx.fillStyle = hoverState.isOpenStudioHovered ? '#052312' : '#111116';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('Open studio', pillX + pillW * 0.5, ctaY + pillH * 0.5);

    // "Read paper →" link (underlines on hover)
    const readPaperX = pillX + pillW + Math.max(18, 28 * s);
    const readPaperY = ctaY + pillH * 0.5;
    ctx.font = `500 ${Math.max(11, 13.5 * s)}px "Inter", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillStyle = hoverState.isReadPaperHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.88)';
    ctx.fillText('Read paper →', readPaperX, readPaperY);

    if (hoverState.isReadPaperHovered) {
      const textMetrics = ctx.measureText('Read paper →');
      ctx.beginPath();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, 1.2 * s);
      const underlineY = readPaperY + Math.max(7, 9 * s);
      ctx.moveTo(readPaperX, underlineY);
      ctx.lineTo(readPaperX + textMetrics.width, underlineY);
      ctx.stroke();
    }

    // 5. Footers: "© Facet Lab" bottom-left and "KHR_materials_dispersion" bottom-right, 11·S px at 34% white
    const footerY = height - Math.max(14, 22 * s);
    const footerSize = Math.max(9.5, 11 * s);
    ctx.font = `400 ${footerSize}px "Inter", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.textBaseline = 'alphabetic';

    ctx.textAlign = 'left';
    ctx.fillText('© Facet Lab', headlineX, footerY);

    ctx.textAlign = 'right';
    const footerRightX = width - width * 0.052;
    ctx.fillText('KHR_materials_dispersion', footerRightX, footerY);

    ctx.restore();
    this.texture.needsUpdate = true;
  }
}

export class NavTextureManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  public texture: THREE.CanvasTexture;

  public width: number = 1000;
  public height: number = 80;
  public S: number = 1;
  public hoverState: CanvasHoverState = {
    isOpenStudioHovered: false,
    isReadPaperHovered: false,
    isNavLinksHovered: false,
    isSignInHovered: false,
  };

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 2048;
    this.canvas.height = 200;
    this.ctx = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.magFilter = THREE.LinearFilter;

    this.render();

    if (typeof document !== 'undefined' && document.fonts) {
      document.fonts.ready.then(() => {
        this.render();
      });
    }
  }

  public resize(navWidth: number, navHeight: number, S: number) {
    this.width = navWidth;
    this.height = navHeight;
    this.S = S;

    const dpr = Math.min(window.devicePixelRatio || 2, 2.5);
    const targetW = Math.max(512, Math.round(navWidth * dpr));
    const targetH = Math.max(64, Math.round(navHeight * dpr));

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.render();
  }

  public updateHover(newHover: Partial<CanvasHoverState>) {
    let changed = false;
    for (const key of Object.keys(newHover) as (keyof CanvasHoverState)[]) {
      if (this.hoverState[key] !== newHover[key]) {
        this.hoverState[key] = newHover[key]!;
        changed = true;
      }
    }
    if (changed) {
      this.render();
    }
  }

  public render() {
    const { ctx, canvas, width, height, S, hoverState } = this;
    const cw = canvas.width;
    const ch = canvas.height;

    ctx.save();
    ctx.clearRect(0, 0, cw, ch);

    const scaleX = cw / width;
    const scaleY = ch / height;
    ctx.scale(scaleX, scaleY);

    const s = Math.max(S, 0.45);
    const midY = height * 0.5;
    const padX = width * 0.052;

    // Square mark + "Facet"
    const markSize = Math.max(12, 16 * s);
    const markX = padX;
    const markY = midY - markSize * 0.5;

    // Draw faceted diamond mark
    ctx.save();
    ctx.translate(markX + markSize * 0.5, markY + markSize * 0.5);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = Math.max(1.2, 1.6 * s);
    ctx.strokeRect(-markSize * 0.38, -markSize * 0.38, markSize * 0.76, markSize * 0.76);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(-markSize * 0.18, -markSize * 0.18, markSize * 0.36, markSize * 0.36);
    ctx.restore();

    // "Facet"
    ctx.font = `600 ${Math.max(12, 15 * s)}px "Inter", sans-serif`;
    ctx.fillStyle = '#f5f5f7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Facet', markX + markSize + Math.max(8, 10 * s), midY);

    // Links: "Studio · Materials · Pricing" (60% white, brighten on hover)
    ctx.textAlign = 'center';
    ctx.font = `400 ${Math.max(11, 13 * s)}px "Inter", sans-serif`;
    ctx.fillStyle = hoverState.isNavLinksHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.60)';
    ctx.fillText('Studio · Materials · Pricing', width * 0.5, midY);

    // "Sign in" right
    ctx.textAlign = 'right';
    ctx.font = `500 ${Math.max(11, 13 * s)}px "Inter", sans-serif`;
    ctx.fillStyle = hoverState.isSignInHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.80)';
    ctx.fillText('Sign in', width - padX, midY);

    ctx.restore();
    this.texture.needsUpdate = true;
  }
}

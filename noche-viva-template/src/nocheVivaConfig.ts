export const ASSET_SOURCES = {
  dayStreet:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_123040_f513c6f7-07d8-410f-a6de-4545268d7e1f.png',
  nightStreet:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_123132_feb5ca9b-fc48-4930-80a0-a8f2fb824330.png',
  facade:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_063353_1267b8e6-3e85-4dde-b424-1647f0a4de2e.png',
  ledgeBand:
    'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261125_063406_591aa9e3-ad36-4e74-9aa7-01de368920f9.png',
} as const;

const WIDTH_BUCKETS = [1280, 1600, 1920, 2496] as const;

export function pickProxyWidth(cssWidth: number, cap = 2496): number {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const needed = cssWidth * dpr;
  let chosen: number = WIDTH_BUCKETS[WIDTH_BUCKETS.length - 1];
  for (const w of WIDTH_BUCKETS) {
    if (w >= needed) {
      chosen = w;
      break;
    }
  }
  return Math.min(chosen, cap);
}

export function buildProxyUrl(sourceUrl: string, width: number): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(sourceUrl)}&q=85&w=${width}`;
}

export function getAssetUrls(viewportW: number, viewportH: number) {
  const streetCssW = Math.max(viewportW, viewportH * 1.26 * 1.506);
  const facadeCssW = Math.max(viewportW, viewportH * 1.5);
  const bandCssW = viewportW;

  const streetW = pickProxyWidth(streetCssW, 2048);
  const facadeW = pickProxyWidth(facadeCssW, 2496);
  const bandW = pickProxyWidth(bandCssW, 2496);

  return {
    dayStreet: buildProxyUrl(ASSET_SOURCES.dayStreet, streetW),
    nightStreet: buildProxyUrl(ASSET_SOURCES.nightStreet, streetW),
    facade: buildProxyUrl(ASSET_SOURCES.facade, facadeW),
    ledgeBand: buildProxyUrl(ASSET_SOURCES.ledgeBand, bandW),
  };
}

export interface PieceDef {
  id: string;
  /** True image u range [0..1] */
  u0: number;
  u1: number;
  /** Mesh u range (includes 9% mirrored overhang on outer pieces A and H) */
  meshU0: number;
  meshU1: number;
}

/**
 * Eight full-height vertical street pieces ordered inner-to-outer
 * so outer pieces (A: BODEGA, H: PALADAR) are drawn last on top.
 */
export const STREET_PIECES: readonly PieceDef[] = [
  { id: 'E', u0: 0.372, u1: 0.628, meshU0: 0.372, meshU1: 0.628 },
  { id: 'D', u0: 0.35, u1: 0.372, meshU0: 0.35, meshU1: 0.372 },
  { id: 'F', u0: 0.628, u1: 0.76, meshU0: 0.628, meshU1: 0.76 },
  { id: 'C', u0: 0.325, u1: 0.35, meshU0: 0.325, meshU1: 0.35 },
  { id: 'G', u0: 0.76, u1: 0.805, meshU0: 0.76, meshU1: 0.805 },
  { id: 'B', u0: 0.2045, u1: 0.325, meshU0: 0.2045, meshU1: 0.325 },
  { id: 'A', u0: 0, u1: 0.2045, meshU0: -0.09, meshU1: 0.2045 },
  { id: 'H', u0: 0.805, u1: 1, meshU0: 0.805, meshU1: 1.09 },
] as const;

export interface PieceMetrics {
  def: PieceDef;
  travel: number;
  /** +1 for left pieces (start shifted right toward centre), -1 for right pieces, 0 for centre */
  dir: number;
  /** Lead time in seconds */
  lead: number;
  /** Rise value at piece centre (used by non-WebGL2 fallback) */
  rCenter: number;
}

export interface HeroGeometry {
  W: number;
  H: number;
  /** Street plate box */
  pw: number;
  ph: number;
  px: number;
  /** Facade cover box & sand gap */
  fw: number;
  fh: number;
  gap: number;
  halfWidth: number;
  facadeTop: number;
  leftImgLeft: number;
  rightImgLeft: number;
  /** Ledge band & title */
  bandHeight: number;
  titleFontSize: number;
  titleTop: number;
  /** Computed piece travel & lead */
  pieces: PieceMetrics[];
}

export function computeRise(d: number): number {
  const ad = Math.abs(d);
  return Math.min(0.32, 0.022 + 1.02 * ad * Math.sqrt(ad));
}

export function computeHeroGeometry(W: number, H: number): HeroGeometry {
  const safeW = Math.max(1, W);
  const safeH = Math.max(1, H);

  // Street plate box
  const ph = Math.max(safeW / 1.506, 1.26 * safeH);
  const pw = 1.506 * ph;
  const px = (safeW - pw) / 2;

  // Facade cover box
  const fh = Math.max(safeH, safeW / 1.5);
  const fw = 1.5 * fh;
  const gap = (8.5 / 664) * safeW;
  const halfWidth = safeW / 2 - gap;
  const facadeTop = (safeH - fh) / 2;
  const leftImgLeft = safeW / 2 - gap - fw / 2;
  const rightImgLeft = -fw / 2;

  // Ledge band & title
  const bandHeight = (1 - 0.799 + 0.03) * safeH;
  const titleFontSize = Math.min(0.118 * safeH, 0.105 * safeW);
  const titleTop = (1 - 0.799) * safeH * 0.56 - titleFontSize / 2;

  // Piece travel & lead
  const pieces: PieceMetrics[] = STREET_PIECES.map((def) => {
    const x0 = px + def.u0 * pw;
    const x1 = px + def.u1 * pw;
    const containsCenter = x0 <= safeW * 0.5 && x1 >= safeW * 0.5;

    let travel = 0;
    let dir = 0;
    if (!containsCenter) {
      const sx0 = Math.max(0, Math.min(safeW, x0));
      const sx1 = Math.max(0, Math.min(safeW, x1));
      const c = ((sx0 + sx1) * 0.5) / safeW;
      travel = 0.93 * Math.abs(c - 0.5) * safeW;
      dir = c < 0.5 ? 1 : -1;
    }

    const lead = Math.max(0, 0.25 * (0.41 - travel / safeW));
    const xfCenter = px + ((def.u0 + def.u1) * 0.5) * pw;
    const dCenter = (xfCenter - safeW * 0.5) / safeW;
    const rCenter = computeRise(dCenter);

    return { def, travel, dir, lead, rCenter };
  });

  return {
    W: safeW,
    H: safeH,
    pw,
    ph,
    px,
    fw,
    fh,
    gap,
    halfWidth,
    facadeTop,
    leftImgLeft,
    rightImgLeft,
    bandHeight,
    titleFontSize,
    titleTop,
    pieces,
  };
}

/** 30 fps LUT: Facade block outward displacement s(T) in fraction of W (raw px / 664) */
export const FACADE_S_LUT: readonly number[] = [
  0, 0, 1, 2, 3, 6, 10, 15, 22, 30, 40, 51, 64, 79, 95, 112, 129, 148, 166.5,
  185, 203.5, 222, 240.5, 259, 277.5, 296, 314.5, 333, 351.5,
].map((v) => v / 664);

/** 30 fps LUT: Shared piece fan-out progress p(T), lands at frame 35 (~1.17 s) */
export const PIECE_P_LUT: readonly number[] = [
  0, 0.005, 0.012, 0.019, 0.021, 0.03, 0.043, 0.061, 0.082, 0.109, 0.141, 0.176,
  0.216, 0.261, 0.308, 0.358, 0.41, 0.464, 0.518, 0.573, 0.626, 0.678, 0.727,
  0.773, 0.814, 0.852, 0.885, 0.915, 0.938, 0.958, 0.972, 0.983, 0.992, 0.996,
  0.999, 1,
];

/** Scroll LUT: Night amount from reel frame 113 (frames 113..136) */
export const NIGHT_LUT: readonly number[] = [
  0, 0.02, 0.04, 0.05, 0.07, 0.09, 0.11, 0.14, 0.18, 0.21, 0.26, 0.3, 0.36,
  0.41, 0.48, 0.54, 0.6, 0.67, 0.74, 0.79, 0.85, 0.91, 0.98, 1,
];

/** Scroll LUT: Pan uniform from reel frame 116 (frames 116..147, normalized by 139.75) */
export const PAN_LUT: readonly number[] = [
  0, 0.25, 0.5, 1.25, 2.5, 4.25, 6.5, 9.5, 13.25, 17.5, 22.5, 28.25, 34.25,
  40.75, 47.75, 55.25, 62.75, 70.5, 78.5, 86.5, 94.25, 101.5, 108.5, 114.75,
  120.75, 125.75, 130.25, 133.75, 136.5, 138.5, 139.5, 139.75,
].map((v) => v / 139.75);

/** Scroll LUT: Ledge band top (fraction of H) from reel frame 137 (frames 137..148) */
export const LEDGE_LUT: readonly number[] = [
  1.02, 0.978, 0.95, 0.921, 0.895, 0.871, 0.851, 0.834, 0.818, 0.807, 0.801,
  0.799,
];

export const INTRO_HOLD_S = 0.4;
export const INTRO_END_T = 1.17;
export const SPRING_OMEGA = 9;
export const WINDOW_GAP_FRAC = 8.5 / 664;
export const WINDOW_MARGIN_FRAC = 8 / 664;

export function sampleLUT(lut: readonly number[], index: number): number {
  if (index <= 0) return lut[0];
  const last = lut.length - 1;
  if (index >= last) return lut[last];
  const i = Math.floor(index);
  const f = index - i;
  return lut[i] + (lut[i + 1] - lut[i]) * f;
}

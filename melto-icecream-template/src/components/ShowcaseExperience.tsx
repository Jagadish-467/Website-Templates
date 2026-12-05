import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BRAND_MAP,
  BrandConfig,
  BrandId,
  hexToRgba,
  spriteStyle,
} from '../brands';
import { PackEngine, PackState } from '../engine/PackEngine';
import {
  clamp,
  easeGlide,
  easeInOutSmooth,
  easeSineInOut,
  easeSweep,
  generateStormSeeds,
  lerp,
} from '../engine/easings';

const ARC_SLOTS = [
  { dx: 0, dy: 0, h: 430, rz: 0, ry: 0 },
  { dx: 245, dy: 24, h: 330, rz: 4, ry: 16 },
  { dx: 452, dy: 44, h: 312, rz: 8, ry: 26 },
  { dx: 660, dy: 80, h: 296, rz: 12, ry: 34 },
  { dx: 860, dy: 118, h: 280, rz: 15, ry: 40 },
];

const HERO_BITS = [
  { x: 0.12, y: 0.2, size: 120, rot: -18, bit: 0, hidePhone: false },
  { x: 0.86, y: 0.18, size: 96, rot: 22, bit: 2, hidePhone: true },
  { x: 0.07, y: 0.74, size: 84, rot: 12, bit: 3, hidePhone: false },
  { x: 0.655, y: 0.15, size: 78, rot: -10, bit: 4, hidePhone: true },
  { x: 0.205, y: 0.885, size: 70, rot: 30, bit: 1, hidePhone: true },
];

function splitTwoLines(name: string): string {
  const idx = name.indexOf(' ');
  if (idx === -1) return name;
  return `${name.slice(0, idx)}\n${name.slice(idx + 1)}`;
}

function oneWordPerLine(name: string): { text: string; isLong: boolean } {
  const words = name.split(/\s+/);
  const isLong = words.some((w) => w.length > 9);
  return { text: words.join('\n'), isLong };
}

function formatCounter(idx: number): string {
  return `0${((idx % 5) + 5) % 5 + 1}`;
}

function getArcSlot(k: number) {
  const ak = Math.min(4, Math.abs(k));
  const i0 = Math.floor(ak);
  const i1 = Math.min(4, i0 + 1);
  const f = ak - i0;
  const s0 = ARC_SLOTS[i0];
  const s1 = ARC_SLOTS[i1];
  const sign = k < 0 ? -1 : k > 0 ? 1 : 0;
  return {
    dx: sign * lerp(s0.dx, s1.dx, f),
    dy: lerp(s0.dy, s1.dy, f),
    h: lerp(s0.h, s1.h, f),
    rz: sign * lerp(s0.rz, s1.rz, f),
    ry: sign * lerp(s0.ry, s1.ry, f),
  };
}

function lerpPackState(a: PackState, b: PackState, t: number): PackState {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    h: lerp(a.h, b.h, t),
    rz: lerp(a.rz, b.rz, t),
    ry: lerp(a.ry, b.ry, t),
    rx: lerp(a.rx, b.rx, t),
    z: lerp(a.z, b.z, t),
    op: lerp(a.op, b.op, t),
    sx: lerp(a.sx, b.sx, t),
    sy: lerp(a.sy, b.sy, t),
    shadow: lerp(a.shadow, b.shadow, t),
  };
}

function computePokeScale(progress: number): { sx: number; sy: number } {
  if (progress <= 0 || progress >= 1) return { sx: 1, sy: 1 };
  if (progress < 0.3) {
    const t = progress / 0.3;
    return { sx: lerp(1, 1.06, t), sy: lerp(1, 0.93, t) };
  }
  if (progress < 0.6) {
    const t = (progress - 0.3) / 0.3;
    return { sx: lerp(1.06, 0.97, t), sy: lerp(0.93, 1.04, t) };
  }
  const t = (progress - 0.6) / 0.4;
  return { sx: lerp(0.97, 1, t), sy: lerp(1.04, 1, t) };
}

interface ShowcaseExperienceProps {
  brandId: BrandId;
  replayNonce: number;
}

export const ShowcaseExperience: React.FC<ShowcaseExperienceProps> = ({
  brandId,
  replayNonce,
}) => {
  const brand: BrandConfig = BRAND_MAP[brandId];
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // Refs for DOM elements & Three.js engine
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PackEngine | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const arcHitRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const countRef = useRef<HTMLDivElement | null>(null);
  const bitsRefs = useRef<(HTMLDivElement | null)[]>([]);
  const insideRef = useRef<HTMLElement | null>(null);
  const inDarkRef = useRef<HTMLDivElement | null>(null);
  const inBackFrameRef = useRef<HTMLDivElement | null>(null);
  const inFrontRef = useRef<HTMLDivElement | null>(null);
  const inFrontFrameRef = useRef<HTMLDivElement | null>(null);
  const inNumRef = useRef<HTMLDivElement | null>(null);
  const inBarRef = useRef<HTMLDivElement | null>(null);
  const inHeadRef = useRef<HTMLHeadingElement | null>(null);
  const inCapRef = useRef<HTMLParagraphElement | null>(null);
  const stormRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shopRef = useRef<HTMLElement | null>(null);
  const shopGridRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardPkRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rangeRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const slotPackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const basketRef = useRef<HTMLButtonElement | null>(null);
  const badgeRef = useRef<HTMLSpanElement | null>(null);
  const navPillRef = useRef<HTMLDivElement | null>(null);
  const navHlRef = useRef<HTMLSpanElement | null>(null);
  const navLinkRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const measureCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // React UI state
  const [introMode, setIntroMode] = useState<'video' | 'logo' | 'done'>(
    reducedMotion ? 'done' : 'video'
  );
  const [entered, setEntered] = useState<boolean>(reducedMotion);
  const [activeIdx, setActiveIdx] = useState<number>(brand.defaultIndex);
  const [autoplay, setAutoplay] = useState<boolean>(!reducedMotion);
  const [navSection, setNavSection] = useState<number>(0);
  const [navTheme, setNavTheme] = useState<'default' | 'light' | 'dark'>('default');
  const [insideStep, setInsideStep] = useState<number>(0);
  const [shopInView, setShopInView] = useState<boolean>(false);
  const [builderInView, setBuilderInView] = useState<boolean>(false);
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null]);
  const [slotKeys, setSlotKeys] = useState<number[]>([0, 0, 0]);
  const [cartCount, setCartCount] = useState<number>(0);
  const [buyAdded, setBuyAdded] = useState<boolean>(false);
  const [hoverOverPack, setHoverOverPack] = useState<boolean>(false);
  const [firstDibsToast, setFirstDibsToast] = useState<boolean>(false);
  const [isPhone, setIsPhone] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 820 : false
  );

  const stormSeeds = useMemo(() => generateStormSeeds(20), []);

  // Mutable animation state inside ref so RAF never tears down or causes re-renders
  const animRef = useRef({
    brand,
    entered: reducedMotion,
    pos: brand.defaultIndex,
    target: brand.defaultIndex,
    activeIdx: brand.defaultIndex,
    autoplay: !reducedMotion,
    lastInteract: performance.now(),
    slide: null as null | {
      from: number;
      to: number;
      start: number;
      dur: number;
      ease: (t: number) => number;
      dir: number;
      swapped: boolean;
      newIdx: number;
    },
    reveal: null as null | {
      color: string;
      pale: boolean;
      start: number;
      dur: number;
    },
    drag: {
      down: false,
      active: false,
      pointerId: -1,
      startX: 0,
      pos0: 0,
      lastX: 0,
      lastT: 0,
      vel: 0,
    },
    step: 0,
    flipRy: 0,
    flipTween: null as null | {
      from: number;
      to: number;
      start: number;
      dur: number;
      swapped: boolean;
      nextStep: number;
    },
    liveTilt: { x: 0, y: 0 },
    livePokeStart: -1,
    phoneShopCentered: false,
    smoothScroll: {
      active: false,
      targetY: 0,
      currentY: 0,
    },
    builderTouched: false,
    builderAutoFilled: false,
    introTimers: [] as number[],
    bitAnims: [] as Animation[],
    rayThrottle: 0,
  });

  // Sync latest brand into animRef
  animRef.current.brand = brand;
  animRef.current.autoplay = autoplay;

  const setFlavColor = useCallback((color: string, isPale?: boolean) => {
    document.documentElement.style.setProperty('--flav', color);
    document.documentElement.classList.toggle('pale', Boolean(isPale));
  }, []);

  const measureTitleFontSize = useCallback(
    (text: string): number => {
      if (!measureCanvasRef.current) {
        measureCanvasRef.current = document.createElement('canvas');
      }
      const ctx = measureCanvasRef.current.getContext('2d');
      if (!ctx) return 64;
      ctx.font = '400 100px "Archivo Black", sans-serif';

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw < 820) {
        const words = text.toUpperCase().split(/\s+/);
        let maxW = 1;
        for (const w of words) {
          maxW = Math.max(maxW, ctx.measureText(w).width);
        }
        const base = clamp(vw * 0.125, 40, 64);
        return Math.min(base, ((vw - 36) * 100) / maxW);
      }
      const u = Math.min(vw / 1440, vh / 900);
      const fullW = Math.max(1, ctx.measureText(text.toUpperCase()).width);
      return Math.min(96 * u, (760 * u * 100) / fullW);
    },
    []
  );

  const renderTitleDOM = useCallback(
    (text: string, animateDir: number | null) => {
      const el = titleRef.current;
      if (!el) return;
      const size = measureTitleFontSize(text);
      el.style.fontSize = `${size}px`;

      const buildWords = () => {
        el.innerHTML = '';
        const words = text.toUpperCase().split(' ');
        const spans: HTMLSpanElement[] = [];
        words.forEach((word) => {
          const wSpan = document.createElement('span');
          wSpan.className = 'word';
          for (const ch of word) {
            const cSpan = document.createElement('span');
            cSpan.className = 'ch';
            cSpan.textContent = ch;
            wSpan.appendChild(cSpan);
            spans.push(cSpan);
          }
          el.appendChild(wSpan);
        });
        return spans;
      };

      if (animateDir === null || reducedMotion) {
        buildWords();
        return;
      }

      const oldChars = Array.from(el.querySelectorAll<HTMLSpanElement>('.ch'));
      const dir = animateDir >= 0 ? 1 : -1;
      oldChars.forEach((ch, idx) => {
        ch.animate(
          [
            { transform: 'translateY(0%)', opacity: 1 },
            { transform: `translateY(${dir * -110}%)`, opacity: 0 },
          ],
          {
            duration: 300,
            delay: idx * 11,
            easing: 'cubic-bezier(.45,0,.75,.3)',
            fill: 'forwards',
          }
        );
      });

      window.setTimeout(() => {
        const newSize = measureTitleFontSize(text);
        el.style.fontSize = `${newSize}px`;
        const newChars = buildWords();
        newChars.forEach((ch, idx) => {
          ch.animate(
            [
              { transform: `translateY(${dir * 110}%)`, opacity: 0 },
              { transform: 'translateY(0%)', opacity: 1 },
            ],
            {
              duration: 620,
              delay: idx * 22,
              easing: 'cubic-bezier(.22,1,.36,1)',
              fill: 'both',
            }
          );
        });
      }, 120);
    },
    [measureTitleFontSize, reducedMotion]
  );

  const crossfadeElement = useCallback(
    (
      el: HTMLElement | null,
      newText: string,
      outDur: number,
      swapDelay: number,
      inDur: number,
      onSwap?: () => void
    ) => {
      if (!el) return;
      const prevTimer = Number(el.dataset.cfTimer || 0);
      if (prevTimer) window.clearTimeout(prevTimer);
      el.getAnimations().forEach((a) => a.cancel());

      if (reducedMotion) {
        el.textContent = newText;
        onSwap?.();
        return;
      }

      const outAnim = el.animate(
        [
          { translate: '0 0', opacity: 1 },
          { translate: '0 -10px', opacity: 0 },
        ],
        {
          duration: outDur,
          easing: 'cubic-bezier(.5,0,.75,0)',
          fill: 'forwards',
        }
      );

      const timer = window.setTimeout(() => {
        delete el.dataset.cfTimer;
        outAnim.cancel();
        el.textContent = newText;
        onSwap?.();
        const inAnim = el.animate(
          [
            { translate: '0 14px', opacity: 0 },
            { translate: '0 0', opacity: 1 },
          ],
          {
            duration: inDur,
            easing: 'cubic-bezier(.22,1,.36,1)',
          }
        );
        inAnim.onfinish = () => {
          inAnim.cancel();
        };
      }, swapDelay);
      el.dataset.cfTimer = String(timer);
    },
    [reducedMotion]
  );

  const updateInsideStepText = useCallback(
    (stepIdx: number, itemIdx: number, instant: boolean) => {
      const b = animRef.current.brand;
      const stepData = b.inside.steps[stepIdx];
      const numStr = `0${stepIdx + 1}`;
      let headText = stepData.headline || '';
      let isLong = false;
      if (stepIdx === 3) {
        const formatted = oneWordPerLine(b.items[itemIdx].name);
        headText = formatted.text;
        isLong = formatted.isLong;
      }

      if (instant || reducedMotion) {
        if (inNumRef.current) inNumRef.current.textContent = numStr;
        if (inHeadRef.current) {
          inHeadRef.current.textContent = headText;
          inHeadRef.current.classList.toggle('long-word', isLong);
        }
        if (inCapRef.current) inCapRef.current.textContent = stepData.caption;
        return;
      }

      crossfadeElement(inNumRef.current, numStr, 240, 40, 460);
      crossfadeElement(inHeadRef.current, headText, 240, 40, 460, () => {
        inHeadRef.current?.classList.toggle('long-word', isLong);
      });
      crossfadeElement(inCapRef.current, stepData.caption, 240, 40, 460);
    },
    [crossfadeElement, reducedMotion]
  );

  const finishRevealNow = useCallback(() => {
    const st = animRef.current;
    if (st.reveal) {
      setFlavColor(st.reveal.color, st.reveal.pale);
      st.reveal = null;
    }
    if (revealRef.current) {
      revealRef.current.style.setProperty('--rv', 'transparent');
      revealRef.current.style.maskImage = 'none';
      (revealRef.current.style as unknown as Record<string, string>).webkitMaskImage = 'none';
    }
  }, [setFlavColor]);

  const triggerFlavourSwap = useCallback(
    (newIdx: number, dir: number) => {
      const st = animRef.current;
      const b = st.brand;
      const item = b.items[newIdx];
      st.activeIdx = newIdx;
      setActiveIdx(newIdx);

      // Update storm piece sprites for new flavour
      stormSeeds.forEach((seed, i) => {
        const el = stormRefs.current[i];
        if (!el) return;
        const bitIdx = seed.useActiveBit ? item.bitIndex : seed.randBit;
        const box = b.bits[bitIdx];
        const s = spriteStyle(box, b.ingSheetW, b.ingSheetH, 0, b.ingSheet);
        el.style.backgroundImage = s.backgroundImage;
        el.style.backgroundSize = s.backgroundSize;
        el.style.backgroundPosition = s.backgroundPosition;
      });

      // Colour reveal
      finishRevealNow();
      if (reducedMotion) {
        setFlavColor(item.color, item.pale);
      } else {
        if (revealRef.current) {
          revealRef.current.style.setProperty('--rv', item.color);
        }
        st.reveal = {
          color: item.color,
          pale: Boolean(item.pale),
          start: performance.now(),
          dur: 420,
        };
      }

      // Title letter-rise
      renderTitleDOM(item.name, dir);

      // Counter crossfade
      crossfadeElement(countRef.current, formatCounter(newIdx), 220, 60, 380);

      // If section 2 is on step 4, update its headline too
      if (st.step === 3) {
        const formatted = oneWordPerLine(item.name);
        crossfadeElement(inHeadRef.current, formatted.text, 240, 40, 460, () => {
          inHeadRef.current?.classList.toggle('long-word', formatted.isLong);
        });
      }
    },
    [crossfadeElement, finishRevealNow, reducedMotion, renderTitleDOM, setFlavColor, stormSeeds]
  );

  const goTo = useCallback(
    (newTarget: number, customDur?: number) => {
      const st = animRef.current;
      st.lastInteract = performance.now();
      const rounded = Math.round(newTarget);
      const prevIdx = ((Math.round(st.target) % 5) + 5) % 5;
      const newIdx = ((rounded % 5) + 5) % 5;
      const dist = Math.abs(rounded - st.pos);
      const dir = rounded >= st.pos ? 1 : -1;
      st.target = rounded;

      if (reducedMotion) {
        st.pos = rounded;
        st.slide = null;
        if (newIdx !== prevIdx) {
          triggerFlavourSwap(newIdx, dir);
        }
        return;
      }

      const extraSlots = Math.max(0, Math.round(dist) - 1);
      const dur = customDur ?? 650 + extraSlots * 160;
      st.slide = {
        from: st.pos,
        to: rounded,
        start: performance.now(),
        dur,
        ease: easeGlide,
        dir,
        swapped: newIdx === prevIdx,
        newIdx,
      };
    },
    [reducedMotion, triggerFlavourSwap]
  );

  // Start floating bits drift animations
  const startBitsAnimation = useCallback(() => {
    const st = animRef.current;
    st.bitAnims.forEach((a) => a.cancel());
    st.bitAnims = [];

    HERO_BITS.forEach((cfg, i) => {
      const el = bitsRefs.current[i];
      if (!el) return;
      if (reducedMotion) {
        el.style.opacity = '0.55';
        return;
      }
      const fade = el.animate([{ opacity: 0 }, { opacity: 0.6 }], {
        duration: 900,
        delay: 300 + 90 * i,
        easing: 'ease-out',
        fill: 'forwards',
      });
      const dx = (i % 2 === 0 ? 1 : -1) * (12 + (i % 3));
      const dy = -(22 + 3 * i);
      const rot = (i % 2 === 0 ? 1 : -1) * (10 + (i % 3));
      const drift = el.animate(
        [
          { transform: 'translate(0px, 0px) rotate(0deg)' },
          { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)` },
          { transform: 'translate(0px, 0px) rotate(0deg)' },
        ],
        {
          duration: 7000 + 900 * i,
          iterations: Infinity,
          easing: 'ease-in-out',
          composite: 'add',
        }
      );
      st.bitAnims.push(fade, drift);
    });
  }, [reducedMotion]);

  const enterHero = useCallback(() => {
    const st = animRef.current;
    if (st.entered) return;
    st.entered = true;
    st.introTimers.forEach((t) => window.clearTimeout(t));
    st.introTimers = [];

    document.body.classList.remove('locked');
    setIntroMode('done');
    setEntered(true);
    st.lastInteract = performance.now();

    const startIdx = st.brand.defaultIndex;
    st.target = startIdx;
    st.activeIdx = startIdx;
    setActiveIdx(startIdx);
    renderTitleDOM(st.brand.items[startIdx].name, null);
    if (countRef.current) countRef.current.textContent = formatCounter(startIdx);

    if (reducedMotion) {
      st.pos = startIdx;
      st.slide = null;
    } else {
      st.pos = -2.6;
      st.slide = {
        from: -2.6,
        to: startIdx,
        start: performance.now(),
        dur: 1700,
        ease: easeSweep,
        dir: 1,
        swapped: true,
        newIdx: startIdx,
      };
    }

    startBitsAnimation();
  }, [reducedMotion, renderTitleDOM, startBitsAnimation]);

  // Initialize Three.js engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    document.documentElement.classList.add('gl');
    const engine = new PackEngine(canvas);
    engineRef.current = engine;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      engine.dispose();
      engineRef.current = null;
      document.documentElement.classList.remove('gl');
    };
  }, []);

  // Load brand config, CSS vars, metadata, intro video, and 3D assets whenever brandId or replayNonce changes
  useEffect(() => {
    const st = animRef.current;
    st.introTimers.forEach((t) => window.clearTimeout(t));
    st.introTimers = [];
    st.bitAnims.forEach((a) => a.cancel());
    st.bitAnims = [];

    // Scroll to top cleanly on brand switch / replay
    window.scrollTo(0, 0);
    st.smoothScroll.active = false;
    st.smoothScroll.currentY = 0;
    st.smoothScroll.targetY = 0;

    // Document title & meta
    document.title = brand.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', brand.description);

    // CSS tokens
    const root = document.documentElement;
    const defaultItem = brand.items[brand.defaultIndex];
    root.style.setProperty('--ink', brand.ink);
    root.style.setProperty('--cream', brand.cream);
    root.style.setProperty('--dark', brand.dark);
    root.style.setProperty('--accent', brand.accent);
    root.style.setProperty('--sheet', `url("${brand.packSheet}")`);
    root.style.setProperty('--g', hexToRgba(brand.defaultGlow, 0.72));
    setFlavColor(defaultItem.color, defaultItem.pale);
    finishRevealNow();

    // Reset state
    st.pos = brand.defaultIndex;
    st.target = brand.defaultIndex;
    st.activeIdx = brand.defaultIndex;
    st.slide = null;
    st.step = 0;
    st.flipRy = 0;
    st.flipTween = null;
    st.liveTilt = { x: 0, y: 0 };
    st.livePokeStart = -1;
    st.phoneShopCentered = false;
    st.builderTouched = false;
    st.builderAutoFilled = false;

    setActiveIdx(brand.defaultIndex);
    setInsideStep(0);
    setNavSection(0);
    setNavTheme('default');
    setSlots([null, null, null]);
    setBuyAdded(false);
    setAutoplay(!reducedMotion);

    // Initialize text content
    renderTitleDOM(defaultItem.name, null);
    if (countRef.current) countRef.current.textContent = formatCounter(brand.defaultIndex);
    updateInsideStepText(0, brand.defaultIndex, true);

    // Initialize storm piece sprites
    stormSeeds.forEach((seed, i) => {
      const el = stormRefs.current[i];
      if (!el) return;
      const bitIdx = seed.useActiveBit ? defaultItem.bitIndex : seed.randBit;
      const box = brand.bits[bitIdx];
      const s = spriteStyle(box, brand.ingSheetW, brand.ingSheetH, 0, brand.ingSheet);
      el.style.backgroundImage = s.backgroundImage;
      el.style.backgroundSize = s.backgroundSize;
      el.style.backgroundPosition = s.backgroundPosition;
      el.style.opacity = '0';
    });

    // Load 3D brand assets
    engineRef.current?.loadBrand(brand);

    // Font loaded re-measure
    document.fonts.ready.then(() => {
      if (animRef.current.brand.id === brand.id) {
        const cur = brand.items[animRef.current.activeIdx];
        if (titleRef.current) {
          titleRef.current.style.fontSize = `${measureTitleFontSize(cur.name)}px`;
        }
      }
    });

    // Intro lifecycle
    if (reducedMotion) {
      st.entered = false;
      enterHero();
      return;
    }

    st.entered = false;
    setEntered(false);
    setIntroMode('video');
    document.body.classList.add('locked');

    let logoShown = false;
    let videoStarted = false;

    const showLogoThenEnter = () => {
      if (logoShown || st.entered) return;
      logoShown = true;
      if (videoRef.current) {
        try {
          videoRef.current.pause();
        } catch {
          // ignore
        }
      }
      setIntroMode('logo');
      const holdTimer = window.setTimeout(() => {
        enterHero();
      }, 380 + 650);
      st.introTimers.push(holdTimer);
    };

    const video = videoRef.current;
    const startPlayback = () => {
      if (!video || videoStarted || logoShown || st.entered) return;
      videoStarted = true;
      try {
        video.currentTime = 0.55;
      } catch {
        // ignore seek error before metadata
      }
      video.play().catch(() => {
        showLogoThenEnter();
      });
    };

    const onCanPlay = () => startPlayback();
    const onTimeUpdate = () => {
      if (video && video.currentTime >= 4.6) {
        showLogoThenEnter();
      }
    };
    const onEnded = () => showLogoThenEnter();
    const onError = () => showLogoThenEnter();

    if (video) {
      video.src = brand.introVideo;
      video.load();
      video.addEventListener('canplay', onCanPlay);
      video.addEventListener('timeupdate', onTimeUpdate);
      video.addEventListener('ended', onEnded);
      video.addEventListener('error', onError);
      if (video.readyState >= 3) {
        startPlayback();
      }
    }

    // If playback hasn't started after 3.5s -> logo
    const startGuard = window.setTimeout(() => {
      if (!videoStarted || (video && video.paused)) {
        showLogoThenEnter();
      }
    }, 3500);

    // Failsafe: if hero not entered after 9s -> enter
    const failsafe = window.setTimeout(() => {
      enterHero();
    }, 9000);

    st.introTimers.push(startGuard, failsafe);

    return () => {
      st.introTimers.forEach((t) => window.clearTimeout(t));
      st.introTimers = [];
      if (video) {
        video.removeEventListener('canplay', onCanPlay);
        video.removeEventListener('timeupdate', onTimeUpdate);
        video.removeEventListener('ended', onEnded);
        video.removeEventListener('error', onError);
      }
      document.body.classList.remove('locked');
    };
  }, [
    brand,
    replayNonce,
    reducedMotion,
    enterHero,
    finishRevealNow,
    measureTitleFontSize,
    renderTitleDOM,
    setFlavColor,
    stormSeeds,
    updateInsideStepText,
  ]);

  // Update sliding nav pill highlight whenever navSection or viewport resizes
  const updateNavHighlight = useCallback((idx: number) => {
    const pill = navPillRef.current;
    const hl = navHlRef.current;
    const link = navLinkRefs.current[idx];
    if (!pill || !hl || !link) return;
    hl.style.left = `${link.offsetLeft}px`;
    hl.style.width = `${link.offsetWidth}px`;
  }, []);

  useEffect(() => {
    updateNavHighlight(navSection);
  }, [navSection, brandId, entered, updateNavHighlight]);

  // IntersectionObservers for Shop reveal & Builder auto-fill
  useEffect(() => {
    const shopEl = shopRef.current;
    const rangeEl = rangeRef.current;
    setShopInView(false);
    setBuilderInView(false);

    const shopObs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShopInView(true);
          shopObs.disconnect();
        }
      },
      { threshold: 0.18 }
    );
    if (shopEl) shopObs.observe(shopEl);

    const rangeObs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setBuilderInView(true);
          const st = animRef.current;
          if (!st.builderTouched && !st.builderAutoFilled) {
            st.builderAutoFilled = true;
            const base = st.activeIdx;
            const picks = [base, (base + 1) % 5, (base + 2) % 5];
            [250, 410, 570].forEach((delay, slotI) => {
              window.setTimeout(() => {
                if (animRef.current.builderTouched) return;
                setSlots((prev) => {
                  const next = [...prev];
                  if (next[slotI] === null) next[slotI] = picks[slotI];
                  return next;
                });
                setSlotKeys((prev) => {
                  const next = [...prev];
                  next[slotI] += 1;
                  return next;
                });
                const col = animRef.current.brand.items[picks[slotI]].color;
                document.documentElement.style.setProperty('--g', hexToRgba(col, 0.72));
                if (glowRef.current) {
                  glowRef.current.classList.remove('pulse');
                  void glowRef.current.offsetWidth;
                  glowRef.current.classList.add('pulse');
                }
              }, delay);
            });
          }
        }
      },
      { threshold: 0.3 }
    );
    if (rangeEl) rangeObs.observe(rangeEl);

    return () => {
      shopObs.disconnect();
      rangeObs.disconnect();
    };
  }, [brandId, replayNonce]);

  // Global resize, keyboard, and smooth desktop wheel scrolling
  useEffect(() => {
    const onResize = () => {
      setIsPhone(window.innerWidth < 820);
      engineRef.current?.resize(window.innerWidth, window.innerHeight);
      const curItem = animRef.current.brand.items[animRef.current.activeIdx];
      if (titleRef.current && curItem) {
        titleRef.current.style.fontSize = `${measureTitleFontSize(curItem.name)}px`;
      }
      updateNavHighlight(navSection);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      animRef.current.smoothScroll.active = false;
      if (!animRef.current.entered) return;
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const hero = heroRef.current;
      if (!hero) return;
      const r = hero.getBoundingClientRect();
      const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (visible < r.height * 0.5) return;
      e.preventDefault();
      goTo(animRef.current.target + (e.key === 'ArrowRight' ? 1 : -1));
    };

    const isTouchDevice =
      'ontouchstart' in window || navigator.maxTouchPoints > 0;

    const onWheel = (e: WheelEvent) => {
      if (
        reducedMotion ||
        isTouchDevice ||
        e.ctrlKey ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        document.body.classList.contains('locked')
      ) {
        return;
      }
      e.preventDefault();
      const ss = animRef.current.smoothScroll;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (!ss.active) {
        ss.currentY = window.scrollY;
        ss.targetY = window.scrollY;
        ss.active = true;
      }
      ss.targetY = clamp(ss.targetY + e.deltaY, 0, maxScroll);
    };

    const onPointerDownGlobal = () => {
      animRef.current.smoothScroll.active = false;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', onPointerDownGlobal);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', onPointerDownGlobal);
    };
  }, [goTo, measureTitleFontSize, navSection, reducedMotion, updateNavHighlight]);

  // Main animation frame loop (drives 3D arc, traveller journey, reveal circle, section 2 flip + storm, smooth scroll, autoplay, nav state)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let prevNavSec = -1;
    let prevNavTheme: 'default' | 'light' | 'dark' = 'default';

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(64, Math.max(1, now - lastTime));
      lastTime = now;

      const st = animRef.current;
      const b = st.brand;
      const engine = engineRef.current;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isPhone = vw < 820;

      // 1. Desktop smooth scroll glide
      const ss = st.smoothScroll;
      if (ss.active && !document.body.classList.contains('locked')) {
        const alpha = 1 - Math.exp(-dt / 120);
        ss.currentY += (ss.targetY - ss.currentY) * alpha;
        if (Math.abs(ss.targetY - ss.currentY) < 0.5) {
          ss.currentY = ss.targetY;
          ss.active = false;
        }
        window.scrollTo(0, ss.currentY);
      }

      // 2. Hero slide tween
      if (st.slide) {
        const t = clamp((now - st.slide.start) / st.slide.dur);
        const eased = st.slide.ease(t);
        st.pos = lerp(st.slide.from, st.slide.to, eased);

        if (!st.slide.swapped && t >= 0.12) {
          st.slide.swapped = true;
          triggerFlavourSwap(st.slide.newIdx, st.slide.dir);
        }
        if (t >= 1) {
          st.pos = st.slide.to;
          if (!st.slide.swapped) {
            st.slide.swapped = true;
            triggerFlavourSwap(st.slide.newIdx, st.slide.dir);
          }
          st.slide = null;
        }
      }

      // 3. Autoplay check (every 3200 ms of no interaction when hero >= 60% in view)
      if (
        st.entered &&
        st.autoplay &&
        !st.drag.active &&
        !st.slide &&
        !document.hidden &&
        now - st.lastInteract >= 3200
      ) {
        const heroEl = heroRef.current;
        if (heroEl) {
          const hr = heroEl.getBoundingClientRect();
          const vis = Math.min(hr.bottom, vh) - Math.max(hr.top, 0);
          if (vis >= hr.height * 0.6) {
            goTo(st.target + 1);
          }
        }
      }

      // Hero geometry metrics
      const heroEl = heroRef.current;
      const heroRect = heroEl ? heroEl.getBoundingClientRect() : { top: 0, height: vh };
      const heroH = heroRect.height || vh;
      const uHero = isPhone
        ? Math.min(vw / 560, heroH / 980)
        : Math.min(vw / 1440, vh / 900);
      const xSpread = isPhone ? 1.02 : 1;
      const cx = vw / 2;
      const cy = heroRect.top + (isPhone ? heroH * 0.4 : heroH / 2 - 78 * uHero);

      // 4. Colour reveal feathered circle
      if (st.reveal && revealRef.current) {
        const t = clamp((now - st.reveal.start) / st.reveal.dur);
        const e = easeGlide(t);
        const localCy = isPhone ? heroH * 0.4 : heroH / 2 - 78 * uHero;
        const maxDist = Math.hypot(
          Math.max(cx, vw - cx),
          Math.max(localCy, heroH - localCy)
        );
        const R = 1.45 * maxDist;
        const r = R * e;
        const f = Math.max(60, 0.35 * r);
        const mask = `radial-gradient(circle at ${cx}px ${localCy}px, #000 ${Math.max(
          0,
          r - f
        )}px, transparent ${r}px)`;
        revealRef.current.style.maskImage = mask;
        (revealRef.current.style as unknown as Record<string, string>).webkitMaskImage = mask;
        if (t >= 1) {
          finishRevealNow();
        }
      }

      // 5. Section 2 scaling, sticky front mirror, step flips, and storm
      const insideEl = insideRef.current;
      const shopEl = shopRef.current;
      const rangeEl = rangeRef.current;

      const insideRect = insideEl
        ? insideEl.getBoundingClientRect()
        : { top: vh, bottom: vh * 6, height: vh * 5 };
      const shopRect = shopEl
        ? shopEl.getBoundingClientRect()
        : { top: vh * 6, bottom: vh * 7, height: vh };
      const rangeRect = rangeEl
        ? rangeEl.getBoundingClientRect()
        : { top: vh * 7, bottom: vh * 8, height: vh };

      // Nav active section & light/dark theme
      const sectionTops = [heroRect.top, insideRect.top, shopRect.top, rangeRect.top];
      let curNav = 0;
      for (let i = 0; i < sectionTops.length; i++) {
        if (sectionTops[i] <= vh * 0.35) curNav = i;
      }
      if (curNav !== prevNavSec) {
        prevNavSec = curNav;
        setNavSection(curNav);
      }

      let curTheme: 'default' | 'light' | 'dark' = 'default';
      if (rangeRect.top <= 60) curTheme = 'dark';
      else if (shopRect.top <= 60) curTheme = 'light';
      if (curTheme !== prevNavTheme) {
        prevNavTheme = curTheme;
        setNavTheme(curTheme);
      }

      // Scale Section 2 frames
      const s2Scale = isPhone
        ? Math.min(vw / 390, vh / 780)
        : Math.min(vw / 1440, vh / 900);
      const frameTransform = `translate(-50%, -50%) scale(${s2Scale})`;
      if (inBackFrameRef.current) inBackFrameRef.current.style.transform = frameTransform;
      if (inFrontFrameRef.current) inFrontFrameRef.current.style.transform = frameTransform;

      // Sticky mirror #inFront
      if (inFrontRef.current) {
        const intersects = insideRect.bottom > 0 && insideRect.top < vh;
        inFrontRef.current.style.visibility = intersects ? 'visible' : 'hidden';
        if (intersects) {
          const pinY =
            insideRect.top > 0
              ? insideRect.top
              : insideRect.bottom < vh
              ? insideRect.bottom - vh
              : 0;
          inFrontRef.current.style.transform = `translateY(${pinY}px)`;
        }
      }

      // Section 2 scroll progress
      const pInside = clamp(-insideRect.top / Math.max(1, insideRect.height - vh));
      const newStep = Math.floor(Math.min(pInside, 0.759) / 0.19);
      const qStorm = clamp((pInside - 0.76) / 0.24);

      if (newStep !== st.step) {
        const prevAngle = st.flipRy;
        const targetAngle = b.inside.steps[newStep].ry;
        st.step = newStep;
        setInsideStep(newStep);

        if (reducedMotion) {
          st.flipRy = targetAngle;
          st.flipTween = null;
          updateInsideStepText(newStep, st.activeIdx, true);
        } else {
          const halfTurns = clamp(Math.abs(targetAngle - prevAngle) / 180, 0.4, 2);
          st.flipTween = {
            from: prevAngle,
            to: targetAngle,
            start: now,
            dur: 720 * halfTurns,
            swapped: false,
            nextStep: newStep,
          };
        }
      }

      if (st.flipTween) {
        const elapsed = now - st.flipTween.start;
        const t = clamp(elapsed / st.flipTween.dur);
        st.flipRy = lerp(st.flipTween.from, st.flipTween.to, easeSineInOut(t));
        const swapTime = 0.38 * Math.min(st.flipTween.dur, 720);
        if (!st.flipTween.swapped && elapsed >= swapTime) {
          st.flipTween.swapped = true;
          updateInsideStepText(st.flipTween.nextStep, st.activeIdx, false);
        }
        if (t >= 1) {
          st.flipRy = st.flipTween.to;
          if (!st.flipTween.swapped) {
            st.flipTween.swapped = true;
            updateInsideStepText(st.flipTween.nextStep, st.activeIdx, false);
          }
          st.flipTween = null;
        }
      }

      // Storm opacity & pieces
      const frontFade = 1 - clamp(4 * qStorm);
      if (inFrontFrameRef.current) inFrontFrameRef.current.style.opacity = String(frontFade);
      if (inNumRef.current) inNumRef.current.style.opacity = String(frontFade);
      if (inDarkRef.current) {
        inDarkRef.current.style.opacity = String(clamp(3.5 * qStorm) * 0.42);
      }

      const inBarRect = inBarRef.current?.getBoundingClientRect();
      const s2Cx = inBarRect ? inBarRect.left + inBarRect.width / 2 : vw / 2;
      const s2Cy = inBarRect ? inBarRect.top + inBarRect.height / 2 : vh / 2;

      if (qStorm > 0 && qStorm < 1 && !reducedMotion) {
        const R = 0.55 * Math.hypot(vw, vh);
        const baseSize = 0.085 * Math.min(vw, vh);
        const stormFade = clamp(5 * qStorm) * clamp(6 * (1 - qStorm));

        // #inFront is translated by pinY, so compute local center inside #inFront
        const pinY =
          insideRect.top > 0
            ? insideRect.top
            : insideRect.bottom < vh
            ? insideRect.bottom - vh
            : 0;
        const localCx = s2Cx;
        const localCy = s2Cy - pinY;

        stormSeeds.forEach((seed, i) => {
          const el = stormRefs.current[i];
          if (!el) return;
          const s = clamp((qStorm - 0.45 * seed.phase) / 0.55);
          if (s <= 0.001 || s >= 0.999) {
            el.style.opacity = '0';
            return;
          }
          const radius = (0.06 + Math.pow(s, 1.5) * 0.95) * R;
          const px = localCx + Math.cos(seed.angle) * radius;
          const py = localCy + Math.sin(seed.angle) * radius * 0.8;
          const sc = (0.2 + 1.7 * s) * seed.size;
          const rot = seed.spin * s;
          const op = Math.sin(Math.PI * s) * stormFade;
          el.style.width = `${baseSize}px`;
          el.style.height = `${baseSize}px`;
          el.style.opacity = op.toFixed(3);
          el.style.transform = `translate3d(${px - baseSize / 2}px, ${
            py - baseSize / 2
          }px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        });
      } else {
        for (let i = 0; i < stormSeeds.length; i++) {
          const el = stormRefs.current[i];
          if (el && el.style.opacity !== '0') el.style.opacity = '0';
        }
      }

      // 6. Compute 3D pack states and render WebGL
      if (engine && engine.isReady()) {
        const p1 = clamp(1 - insideRect.top / vh);
        const p3 = clamp((vh - shopRect.top) / (0.7 * vh));

        // On phones, smoothly center the live card the first time p3 > 0
        if (isPhone && p3 > 0 && !st.phoneShopCentered) {
          st.phoneShopCentered = true;
          const liveCard = cardRefs.current[st.activeIdx];
          if (liveCard && shopGridRef.current) {
            liveCard.scrollIntoView({
              behavior: reducedMotion ? 'auto' : 'smooth',
              inline: 'center',
              block: 'nearest',
            });
          }
        } else if (p3 <= 0) {
          st.phoneShopCentered = false;
        }

        const otherFade = 1 - clamp(1.6 * p1);
        const jT = Math.round(st.target);
        const baseJ = Math.floor(st.pos);

        const makeHeroState = (j: number): PackState => {
          const k = j - st.pos;
          const slot = getArcSlot(k);
          const absK = Math.abs(k);
          const opEdge = clamp((3.9 - absK) / 0.6);
          let y = cy + slot.dy * uHero;
          let rz = slot.rz;
          if (!reducedMotion) {
            const floatB = Math.sin((now / 4600) * Math.PI * 2 + 1.37 * j);
            y -= (0.5 * floatB + 0.5) * 9 * uHero;
            rz += 0.4 * floatB;
          }
          return {
            x: cx + slot.dx * uHero * xSpread,
            y,
            h: slot.h * uHero * b.hs,
            rz,
            ry: slot.ry,
            rx: 0,
            z: -absK * 34 * uHero,
            op: opEdge,
            sx: 1,
            sy: 1,
            shadow: 1,
          };
        };

        // Update 11 pool packs (skipping jT which is drawn as the traveller)
        for (let slotI = 0; slotI < 11; slotI++) {
          const j = baseJ - 5 + slotI;
          if (j === jT) {
            engine.hidePoolSlot(slotI);
            continue;
          }
          const state = makeHeroState(j);
          state.op *= otherFade;
          if (!st.entered) state.op = 0;
          engine.updatePoolSlot(slotI, j, state, j);
        }

        // Traveller state A (hero)
        const stateA = makeHeroState(jT);

        // Traveller state B (section 2)
        const bobY = reducedMotion ? 0 : Math.sin((now / 2600) * Math.PI * 2) * 6;
        const stormSpin = reducedMotion ? 0 : 720 * qStorm;
        const stateB: PackState = {
          x: s2Cx,
          y: s2Cy + bobY,
          h: inBarRect ? inBarRect.height : 500,
          rz: 14,
          ry: st.flipRy + stormSpin,
          rx: 0,
          z: 0,
          op: 1,
          sx: 1,
          sy: 1,
          shadow: 1,
        };

        // Traveller state C (live shop card)
        const livePk = cardPkRefs.current[st.activeIdx];
        const pkRect = livePk?.getBoundingClientRect();
        const nearestTurn = Math.round(stateB.ry / 360) * 360;
        let pokeSx = 1;
        let pokeSy = 1;
        if (st.livePokeStart > 0) {
          const pp = (now - st.livePokeStart) / 500;
          if (pp >= 1) {
            st.livePokeStart = -1;
          } else {
            const sc = computePokeScale(pp);
            pokeSx = sc.sx;
            pokeSy = sc.sy;
          }
        }

        const stateC: PackState = {
          x: pkRect ? pkRect.left + pkRect.width / 2 : vw / 2,
          y: pkRect ? pkRect.top + pkRect.height / 2 : vh / 2,
          h: pkRect ? pkRect.height : 220,
          rz: 0,
          ry: nearestTurn + st.liveTilt.x * 14,
          rx: -st.liveTilt.y * 14,
          z: 30,
          op: pkRect && pkRect.bottom > -180 ? 1 : 0,
          sx: pokeSx,
          sy: pokeSy,
          shadow: 0.7,
        };

        let finalState = stateA;
        if (p1 > 0) {
          finalState = lerpPackState(finalState, stateB, easeInOutSmooth(p1));
        }
        if (p3 > 0) {
          finalState = lerpPackState(finalState, stateC, easeInOutSmooth(p3));
        }
        if (!st.entered) finalState.op = 0;

        engine.updateTraveller(jT, finalState, jT);
        engine.render();
      }

      if (engine?.isSoftwareGl) {
        rafId = engine.afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(rafId);
    };
  }, [
    finishRevealNow,
    goTo,
    reducedMotion,
    stormSeeds,
    triggerFlavourSwap,
    updateInsideStepText,
  ]);

  // Hero arc pointer drag, flick, tap raycast, and hover cursor
  const handleArcPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !animRef.current.entered) return;
    const st = animRef.current;
    st.lastInteract = performance.now();
    st.drag = {
      down: true,
      active: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      pos0: st.pos,
      lastX: e.clientX,
      lastT: performance.now(),
      vel: 0,
    };
  };

  const handleArcPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = animRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPhone = vw < 820;
    const heroH = heroRef.current?.getBoundingClientRect().height || vh;
    const uHero = isPhone
      ? Math.min(vw / 560, heroH / 980)
      : Math.min(vw / 1440, vh / 900);
    const slotPx = 245 * uHero * (isPhone ? 1.02 : 1);

    if (st.drag.down) {
      const dx = e.clientX - st.drag.startX;
      if (!st.drag.active && Math.abs(dx) > 6) {
        st.drag.active = true;
        st.slide = null;
        document.body.classList.add('dragging');
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }
      if (st.drag.active) {
        const now = performance.now();
        const dt = Math.max(1, now - st.drag.lastT);
        const instVel = -(e.clientX - st.drag.lastX) / slotPx / dt;
        st.drag.vel = lerp(st.drag.vel, instVel, 0.4);
        st.drag.lastX = e.clientX;
        st.drag.lastT = now;
        st.pos = st.drag.pos0 - dx / slotPx;
        st.lastInteract = now;
      }
      return;
    }

    // Hover raycast cursor (mouse only, throttled)
    if (e.pointerType === 'mouse' && st.entered) {
      const now = performance.now();
      if (now - st.rayThrottle > 40) {
        st.rayThrottle = now;
        const hit = engineRef.current?.raycastArc(e.clientX, e.clientY);
        setHoverOverPack(hit !== null && hit !== undefined);
      }
    }
  };

  const finishArcDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const st = animRef.current;
    if (!st.drag.down) return;
    const wasActive = st.drag.active;
    st.drag.down = false;
    st.drag.active = false;
    document.body.classList.remove('dragging');
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (wasActive) {
      const flickOffset = cancelled ? 0 : clamp(st.drag.vel * 220, -2, 2);
      const snapTo = Math.round(st.pos + flickOffset);
      if (cancelled && Math.abs(snapTo - st.pos) < 0.02) {
        st.pos = snapTo;
        return;
      }
      const dur = Math.max(380, 650 * Math.min(1, Math.abs(snapTo - st.pos) + 0.35));
      goTo(snapTo, dur);
    } else if (!cancelled) {
      // Tap/click: raycast against visible 3D packs
      const hitArcIdx = engineRef.current?.raycastArc(e.clientX, e.clientY);
      if (hitArcIdx !== null && hitArcIdx !== undefined) {
        const k = hitArcIdx - Math.round(st.target);
        if (k !== 0) {
          goTo(st.target + k);
        }
      }
    }
  };

  // Fly to cart helper (§11)
  const flyToCart = useCallback(
    (sourceEls: (HTMLElement | null)[], addCount: number) => {
      const bumpBadge = () => {
        setCartCount((c) => c + addCount);
        if (badgeRef.current) {
          badgeRef.current.classList.remove('pop');
          void badgeRef.current.offsetWidth;
          badgeRef.current.classList.add('pop');
        }
      };

      const basket = basketRef.current;
      if (reducedMotion || !basket) {
        bumpBadge();
        return;
      }

      const validEls = sourceEls.filter((el): el is HTMLElement => Boolean(el));
      if (validEls.length === 0) {
        bumpBadge();
        return;
      }

      const bRect = basket.getBoundingClientRect();
      const bx = bRect.left + bRect.width / 2;
      const by = bRect.top + bRect.height / 2;

      let landed = 0;
      validEls.forEach((src, i) => {
        const r = src.getBoundingClientRect();
        const cs = window.getComputedStyle(src);
        const clone = document.createElement('div');
        clone.style.position = 'fixed';
        clone.style.left = `${r.left}px`;
        clone.style.top = `${r.top}px`;
        clone.style.width = `${r.width}px`;
        clone.style.height = `${r.height}px`;
        clone.style.zIndex = '70';
        clone.style.pointerEvents = 'none';
        clone.style.backgroundImage = cs.backgroundImage;
        clone.style.backgroundSize = cs.backgroundSize;
        clone.style.backgroundPosition = cs.backgroundPosition;
        clone.style.backgroundRepeat = 'no-repeat';
        clone.style.filter = 'drop-shadow(0 10px 14px rgba(0,0,0,.25))';
        document.body.appendChild(clone);

        const sx = r.left + r.width / 2;
        const sy = r.top + r.height / 2;
        const dx = bx - sx;
        const dy = by - sy;
        const lift = Math.min(160, 0.35 * Math.abs(dy) + 60);
        const k = Math.min(0.2, 30 / Math.max(1, r.height));

        const anim = clone.animate(
          [
            {
              transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)',
              opacity: 1,
            },
            {
              offset: 0.45,
              transform: `translate3d(${dx * 0.4}px, ${dy * 0.4 - lift}px, 0) scale(${
                0.45 + k
              }) rotate(-10deg)`,
              opacity: 1,
            },
            {
              transform: `translate3d(${dx}px, ${dy}px, 0) scale(${k}) rotate(-18deg)`,
              opacity: 0.15,
            },
          ],
          {
            duration: 900,
            delay: i * 120,
            easing: 'cubic-bezier(.5,0,.2,1)',
            fill: 'forwards',
          }
        );

        anim.onfinish = () => {
          clone.remove();
          if (basketRef.current) {
            basketRef.current.classList.remove('bump');
            void basketRef.current.offsetWidth;
            basketRef.current.classList.add('bump');
          }
          landed += 1;
          if (landed === validEls.length) {
            bumpBadge();
          }
        };
      });
    },
    [reducedMotion]
  );

  // Scroll helpers
  const scrollToSection = (id: string) => {
    animRef.current.smoothScroll.active = false;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToInsideStep = (stepIdx: number) => {
    animRef.current.smoothScroll.active = false;
    const sec = insideRef.current;
    if (!sec) return;
    const vh = window.innerHeight;
    const secTop = window.scrollY + sec.getBoundingClientRect().top;
    const pMid = stepIdx * 0.19 + 0.095;
    const targetY = secTop + pMid * (sec.offsetHeight - vh);
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  // Shop card tilt & poke handlers
  const handleCardMove = (e: React.PointerEvent<HTMLDivElement>, idx: number) => {
    if (e.pointerType !== 'mouse' || reducedMotion) return;
    const card = cardRefs.current[idx];
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.classList.add('tilting');
    card.style.transform = `translateY(-8px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(
      x * 12
    ).toFixed(2)}deg)`;
    if (idx === animRef.current.activeIdx) {
      animRef.current.liveTilt = { x, y };
    }
  };

  const handleCardLeave = (idx: number) => {
    const card = cardRefs.current[idx];
    if (!card) return;
    card.classList.remove('tilting', 'pressed');
    card.style.transform = '';
    if (idx === animRef.current.activeIdx) {
      animRef.current.liveTilt = { x: 0, y: 0 };
    }
  };

  const handleCardPoke = (idx: number) => {
    if (reducedMotion) return;
    if (idx === animRef.current.activeIdx) {
      animRef.current.livePokeStart = performance.now();
      return;
    }
    const pk = cardPkRefs.current[idx];
    if (!pk) return;
    pk.animate(
      [
        { transform: 'translateX(-50%) translateZ(30px) scale(1, 1)' },
        { offset: 0.3, transform: 'translateX(-50%) translateZ(30px) scale(1.06, 0.93)' },
        { offset: 0.6, transform: 'translateX(-50%) translateZ(30px) scale(0.97, 1.04)' },
        { transform: 'translateX(-50%) translateZ(30px) scale(1, 1)' },
      ],
      { duration: 500, easing: 'ease-out' }
    );
  };

  // Builder handlers
  const pulseGlowWith = (color: string) => {
    document.documentElement.style.setProperty('--g', hexToRgba(color, 0.72));
    if (glowRef.current) {
      glowRef.current.classList.remove('pulse');
      void glowRef.current.offsetWidth;
      glowRef.current.classList.add('pulse');
    }
  };

  const addToBuilderSlot = (itemIdx: number) => {
    animRef.current.builderTouched = true;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    const next = [...slots];
    next[emptyIdx] = itemIdx;
    setSlots(next);
    setSlotKeys((prev) => {
      const k = [...prev];
      k[emptyIdx] += 1;
      return k;
    });
    pulseGlowWith(brand.items[itemIdx].color);
  };

  const removeBuilderSlot = (slotIdx: number) => {
    animRef.current.builderTouched = true;
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    const remaining = next.find((s) => s !== null);
    pulseGlowWith(
      remaining !== undefined && remaining !== null
        ? brand.items[remaining].color
        : brand.defaultGlow
    );
  };

  const handleBuyPack = () => {
    const filledCount = slots.filter((s) => s !== null).length;
    if (filledCount < 3 || buyAdded) return;
    animRef.current.builderTouched = true;
    flyToCart([slotPackRefs.current[0], slotPackRefs.current[1], slotPackRefs.current[2]], 1);
    setBuyAdded(true);
    window.setTimeout(() => {
      setSlots([null, null, null]);
    }, 60);
    window.setTimeout(() => {
      setBuyAdded(false);
    }, 1660);
  };

  const remainingSlots = slots.filter((s) => s === null).length;
  const barBox = isPhone ? brand.inside.phoneBar : brand.inside.desktopBar;

  return (
    <>
      {/* 1. Shared Fixed WebGL Canvas (layer 2) */}
      <canvas id="gl" ref={canvasRef} />

      {/* 2. Intro Overlay (layer 100) */}
      <div
        id="intro"
        ref={introRef}
        className={
          introMode === 'done'
            ? 'hidden'
            : introMode === 'logo'
            ? 'logo-mode'
            : ''
        }
        aria-hidden={introMode === 'done'}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
        />
        <button
          type="button"
          className="skip-pill"
          onClick={() => enterHero()}
        >
          Skip intro
        </button>
        <div className="intro-stamp">
          <svg className="intro-stamp-mark" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="18" fill={brand.ink} />
            <path d={brand.logoPath} fill={brand.cream} />
          </svg>
          <span className="intro-stamp-word">{brand.name}</span>
        </div>
      </div>

      {/* 3. Navigation (layer 50) */}
      <header
        className={`nav ${entered ? 'entered' : ''} ${
          navTheme === 'light' ? 'light' : navTheme === 'dark' ? 'dark' : ''
        }`}
      >
        <button
          type="button"
          className="nav-brand"
          onClick={() => scrollToSection('flavors')}
        >
          <svg className="nav-mark" viewBox="0 0 36 36" aria-hidden="true">
            <circle className="disc" cx="18" cy="18" r="18" />
            <path className="glyph" d={brand.logoPath} />
          </svg>
          <span className="nav-word">{brand.name}</span>
        </button>

        <nav className="nav-pill" ref={navPillRef} aria-label="Primary">
          <span className="nav-hl" ref={navHlRef} aria-hidden="true" />
          {(['flavors', 'inside', 'shop', 'range'] as const).map((secId, idx) => (
            <button
              key={secId}
              type="button"
              ref={(el) => {
                navLinkRefs.current[idx] = el;
              }}
              className={`nav-link ${navSection === idx ? 'active' : ''}`}
              onClick={() => scrollToSection(secId)}
            >
              {brand.nav.links[idx]}
            </button>
          ))}
        </nav>

        <div className="nav-right">
          <button
            type="button"
            className="nav-chip"
            onClick={() => scrollToSection('range')}
          >
            % OFF
          </button>
          <button
            type="button"
            className="nav-basket"
            ref={basketRef}
            aria-label={`Shopping basket (${cartCount} items)`}
            onClick={() => scrollToSection('range')}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span
              ref={badgeRef}
              className={`cart-badge ${cartCount > 0 ? 'show' : ''}`}
            >
              {cartCount}
            </span>
          </button>
          <button
            type="button"
            className="nav-cta"
            onClick={() => {
              setFirstDibsToast(true);
              window.setTimeout(() => setFirstDibsToast(false), 2200);
              scrollToSection('range');
            }}
          >
            {firstDibsToast ? 'Save $1.49 ↓' : 'First dibs'}
          </button>
        </div>
      </header>

      {/* 4. Section 1 — Hero Carousel (#flavors) */}
      <section id="flavors" ref={heroRef}>
        <div className="reveal" ref={revealRef} />
        <div className={`rings ${entered ? 'entered' : ''}`} />
        <div className="bits" aria-hidden="true">
          {HERO_BITS.map((cfg, idx) => {
            const box = brand.bits[cfg.bit];
            const s = spriteStyle(box, brand.ingSheetW, brand.ingSheetH, 0, brand.ingSheet);
            const sizeMult = isPhone ? 1.3 : 1;
            const pxExpr = `calc(${cfg.size * sizeMult} * var(--u))`;
            return (
              <div
                key={`${brand.id}-bit-${idx}`}
                ref={(el) => {
                  bitsRefs.current[idx] = el;
                }}
                className={`spr bit ${cfg.hidePhone ? 'bit-hide-phone' : ''}`}
                style={{
                  ...s,
                  left: `${cfg.x * 100}%`,
                  top: `${cfg.y * 100}%`,
                  width: pxExpr,
                  height: pxExpr,
                  transform: `translate(-50%, -50%) rotate(${cfg.rot}deg)`,
                }}
              />
            );
          })}
        </div>

        <div
          className={`arc ${hoverOverPack ? 'over-pack' : ''}`}
          ref={arcHitRef}
          onPointerDown={handleArcPointerDown}
          onPointerMove={handleArcPointerMove}
          onPointerUp={(e) => finishArcDrag(e, false)}
          onPointerCancel={(e) => finishArcDrag(e, true)}
          onPointerLeave={() => setHoverOverPack(false)}
        />

        <button
          id="play"
          type="button"
          className={entered ? 'entered' : ''}
          aria-label={brand.nav.nextAria}
          onClick={() => goTo(animRef.current.target + 1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="4" y1="12" x2="19" y2="12" />
            <polyline points="13 6 19 12 13 18" />
          </svg>
        </button>

        <h1 id="title" className="disp" ref={titleRef} aria-live="polite" />

        <div id="count" ref={countRef} className={entered ? 'entered' : ''} aria-hidden="true">
          {formatCounter(activeIdx)}
        </div>

        <button
          id="auto"
          type="button"
          className={entered ? 'entered' : ''}
          aria-pressed={autoplay}
          onClick={() => {
            animRef.current.lastInteract = performance.now();
            setAutoplay((a) => !a);
          }}
        >
          <span className="auto-ring" aria-hidden="true">
            {autoplay ? (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                <rect x="1.5" y="1" width="2.4" height="8" rx="1.2" />
                <rect x="6.1" y="1" width="2.4" height="8" rx="1.2" />
              </svg>
            ) : (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                <path d="M2.5 1.4 8.5 5 2.5 8.6z" />
              </svg>
            )}
          </span>
          <span className="auto-lbl">AUTOPLAY</span>
        </button>
      </section>

      {/* 5. Section 2 — Pinned "Inside" (#inside) */}
      <section id="inside" ref={insideRef}>
        <div className="pin">
          <div className="in-dark" ref={inDarkRef} />
          <div className="in-frame" ref={inBackFrameRef}>
            <div className="in-num" ref={inNumRef} aria-hidden="true">
              01
            </div>
            <div
              id="inBar"
              ref={inBarRef}
              style={{
                left: `${barBox.left}px`,
                top: `${barBox.top}px`,
                width: `${barBox.w}px`,
                height: `${barBox.h}px`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Section 2 Fixed Front Layer (z 3, above #gl z 2) */}
      <div id="inFront" ref={inFrontRef}>
        <div className="in-frame" ref={inFrontFrameRef}>
          <h2 className="in-head" ref={inHeadRef} />
          <div className="in-icons">
            {/* Step 1: Leaf */}
            <button
              type="button"
              className={insideStep === 0 ? 'active' : ''}
              aria-label={brand.inside.iconLabels[0]}
              onClick={() => scrollToInsideStep(0)}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
              </svg>
            </button>
            {/* Step 2: Four grains */}
            <button
              type="button"
              className={insideStep === 1 ? 'active' : ''}
              aria-label={brand.inside.iconLabels[1]}
              onClick={() => scrollToInsideStep(1)}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <ellipse cx="8.5" cy="8.5" rx="2.5" ry="3.8" transform="rotate(-30 8.5 8.5)" />
                <ellipse cx="15.5" cy="8.5" rx="2.5" ry="3.8" transform="rotate(30 15.5 8.5)" />
                <ellipse cx="8.5" cy="15.5" rx="2.5" ry="3.8" transform="rotate(30 8.5 15.5)" />
                <ellipse cx="15.5" cy="15.5" rx="2.5" ry="3.8" transform="rotate(-30 15.5 15.5)" />
              </svg>
            </button>
            {/* Step 3: Heart */}
            <button
              type="button"
              className={insideStep === 2 ? 'active' : ''}
              aria-label={brand.inside.iconLabels[2]}
              onClick={() => scrollToInsideStep(2)}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </button>
            {/* Step 4: Bolt */}
            <button
              type="button"
              className={insideStep === 3 ? 'active' : ''}
              aria-label={brand.inside.iconLabels[3]}
              onClick={() => scrollToInsideStep(3)}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </button>
          </div>
          <p className="in-cap" ref={inCapRef} />
        </div>

        <div className="storm-layer" aria-hidden="true">
          {stormSeeds.map((_, i) => (
            <div
              key={`${brand.id}-storm-${i}`}
              ref={(el) => {
                stormRefs.current[i] = el;
              }}
              className="spr storm-piece"
            />
          ))}
        </div>
      </div>

      {/* 6. Section 3 — Shop (#shop) */}
      <section id="shop" ref={shopRef} className={shopInView ? 'in-view' : ''}>
        <h2 className="shop-head">
          <span className="reveal-line">
            <span>{brand.shop.headline[0]}</span>
          </span>
          <span className="reveal-line l2">
            <span>{brand.shop.headline[1]}</span>
          </span>
        </h2>

        <p className="shop-cap">{brand.shop.caption}</p>

        <div className="shop-grid" ref={shopGridRef}>
          {brand.items.map((item, idx) => {
            const isLive = idx === activeIdx;
            const spr = spriteStyle(item.box, brand.sheetW, brand.sheetH, 4);
            return (
              <div
                key={`${brand.id}-card-${idx}`}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`card ${isLive ? 'live' : ''} ${item.pale ? 'pale-card' : ''}`}
                style={{
                  ['--c' as string]: item.color,
                  transitionDelay: shopInView ? `${idx * 80}ms` : '0ms',
                }}
                onPointerMove={(e) => handleCardMove(e, idx)}
                onPointerLeave={() => handleCardLeave(idx)}
                onPointerDown={() => cardRefs.current[idx]?.classList.add('pressed')}
                onPointerUp={() => cardRefs.current[idx]?.classList.remove('pressed')}
                onClick={() => handleCardPoke(idx)}
              >
                <div className="card-name">{splitTwoLines(item.name)}</div>
                <div
                  ref={(el) => {
                    cardPkRefs.current[idx] = el;
                  }}
                  className="spr pk"
                  style={{
                    ...spr,
                    width: `calc(${brand.shop.pk.w} * var(--w))`,
                    height: `calc(${brand.shop.pk.h} * var(--w))`,
                    top: `calc(${brand.shop.pk.top} * var(--w))`,
                  }}
                />
                <button
                  type="button"
                  className="card-add"
                  aria-label={`Add ${brand.shop.addUnit} of ${item.name} to the cart`}
                  onClick={(e) => {
                    e.stopPropagation();
                    flyToCart([cardPkRefs.current[idx]], 1);
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
                    <line x1="8" y1="3" x2="8" y2="13" />
                    <line x1="3" y1="8" x2="13" y2="8" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Section 4 — Build your 3 pack (#range) */}
      <section id="range" ref={rangeRef} className={builderInView ? 'in-view' : ''}>
        <div className="builder-left">
          <h2 className="builder-head">
            <span className="reveal-line">
              <span>BUILD YOUR</span>
            </span>
            <span className="reveal-line l2">
              <span>
                <span className="three-box">3</span> PACK &amp;
              </span>
            </span>
            <span className="reveal-line l2">
              <span>SAVE $1.49</span>
            </span>
          </h2>

          {/* Mobile glow appears above thumbs naturally if CSS orders it; desktop glow is absolute right */}
          <div className="glow-stage" ref={glowRef}>
            {slots.map((itemIdx, sIdx) => {
              const filled = itemIdx !== null;
              const item = filled ? brand.items[itemIdx] : null;
              const spr = item
                ? spriteStyle(item.box, brand.sheetW, brand.sheetH, 4)
                : undefined;
              return (
                <div
                  key={`slot-${sIdx}`}
                  className={`slot slot-${sIdx} ${filled ? 'filled' : ''}`}
                >
                  {filled && item && (
                    <div
                      key={`pack-${sIdx}-${slotKeys[sIdx]}`}
                      ref={(el) => {
                        slotPackRefs.current[sIdx] = el;
                      }}
                      className="spr slot-pack"
                      style={{
                        ...spr,
                        width: `calc(${brand.builder.slotSprite.w} * var(--w))`,
                        height: `calc(${brand.builder.slotSprite.h} * var(--w))`,
                      }}
                    />
                  )}
                  <button
                    type="button"
                    className="slot-x"
                    aria-label={
                      filled && item
                        ? `Remove ${item.name} from slot ${sIdx + 1}`
                        : `Empty slot ${sIdx + 1}`
                    }
                    onClick={() => {
                      if (filled) removeBuilderSlot(sIdx);
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <line x1="3" y1="3" x2="11" y2="11" />
                      <line x1="11" y1="3" x2="3" y2="11" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="thumbs">
            {brand.items.map((item, idx) => {
              const countInPack = slots.filter((s) => s === idx).length;
              const spr = spriteStyle(item.box, brand.sheetW, brand.sheetH, 4);
              return (
                <button
                  key={`${brand.id}-thumb-${idx}`}
                  type="button"
                  className="thumb"
                  style={{ ['--c' as string]: item.color }}
                  onClick={() => addToBuilderSlot(idx)}
                >
                  <span className="thumb-sq">
                    <span
                      className="spr"
                      style={{
                        ...spr,
                        width: `calc(${brand.builder.thumbSprite.w} * var(--w))`,
                        height: `calc(${brand.builder.thumbSprite.h} * var(--w))`,
                        minWidth: '22px',
                        minHeight: '42px',
                      }}
                    />
                  </span>
                  <span className="thumb-lbl">{item.name}</span>
                  <span className={`thumb-ring ${countInPack > 0 ? 'has' : ''}`}>
                    {countInPack === 1 ? '✓' : countInPack > 1 ? countInPack : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            id="buy"
            type="button"
            className={buyAdded ? 'added' : ''}
            disabled={!buyAdded && remainingSlots > 0}
            onClick={handleBuyPack}
          >
            {buyAdded ? (
              <span>Added to cart</span>
            ) : remainingSlots > 0 ? (
              <span>Pick {remainingSlots} more</span>
            ) : (
              <>
                <span>Add 3 pack to cart</span>
                <span className="price">$7.48</span>
              </>
            )}
          </button>
        </div>
      </section>
    </>
  );
};

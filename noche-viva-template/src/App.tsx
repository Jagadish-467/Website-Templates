import { useEffect, useRef, type MouseEvent } from 'react';
import {
  FACADE_S_LUT,
  INTRO_END_T,
  INTRO_HOLD_S,
  LEDGE_LUT,
  NIGHT_LUT,
  PAN_LUT,
  PIECE_P_LUT,
  SPRING_OMEGA,
  STREET_PIECES,
  WINDOW_GAP_FRAC,
  WINDOW_MARGIN_FRAC,
  computeHeroGeometry,
  getAssetUrls,
  sampleLUT,
  type HeroGeometry,
} from './nocheVivaConfig';
import { createStreetRenderer, type StreetRenderer } from './streetRenderer';

const LEFT_LINKS = ['plazas', 'music', 'rum'] as const;
const RIGHT_LINKS = ['stays', 'journal', 'contact'] as const;

function loadAndDecodeImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(
          () => resolve(img),
          () => resolve(img)
        );
      } else {
        resolve(img);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
}

function getScrollProgress(): number {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll <= 0) return 0;
  return Math.max(0, Math.min(1, window.scrollY / maxScroll));
}

export default function App() {
  const heroRef = useRef<HTMLElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const dayPlateRef = useRef<HTMLImageElement | null>(null);
  const nightPlateRef = useRef<HTMLImageElement | null>(null);
  const layersRef = useRef<HTMLDivElement | null>(null);
  const bandRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const leftHalfRef = useRef<HTMLDivElement | null>(null);
  const rightHalfRef = useRef<HTMLDivElement | null>(null);
  const leftFacadeImgRef = useRef<HTMLImageElement | null>(null);
  const rightFacadeImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const heroEl = heroRef.current;
    const worldEl = worldRef.current;
    const dayPlateEl = dayPlateRef.current;
    const nightPlateEl = nightPlateRef.current;
    const layersEl = layersRef.current;
    const bandEl = bandRef.current;
    const titleEl = titleRef.current;
    const leftHalfEl = leftHalfRef.current;
    const rightHalfEl = rightHalfRef.current;
    const leftFacadeImgEl = leftFacadeImgRef.current;
    const rightFacadeImgEl = rightFacadeImgRef.current;

    if (
      !heroEl ||
      !worldEl ||
      !dayPlateEl ||
      !nightPlateEl ||
      !layersEl ||
      !bandEl ||
      !titleEl ||
      !leftHalfEl ||
      !rightHalfEl ||
      !leftFacadeImgEl ||
      !rightFacadeImgEl
    ) {
      return;
    }

    let disposed = false;
    let renderer: StreetRenderer | null = null;
    let rafId = 0;
    let resizeTimer = 0;
    let fallbackTimer = 0;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    let ready = false;
    let fallbackMode = false;
    let introDone = reducedMotion;
    let introStart = 0;
    let lastFrameTime = performance.now();

    let sCur = 0;
    let sVel = 0;
    const pieceOffsets = new Array<number>(STREET_PIECES.length).fill(0);

    const measureHero = (): HeroGeometry => {
      const w = heroEl.clientWidth || window.innerWidth;
      const h = heroEl.clientHeight || window.innerHeight;
      return computeHeroGeometry(w, h);
    };

    let geom = measureHero();

    const applyDomGeometry = (g: HeroGeometry) => {
      // Street plate fallback box
      worldEl.style.left = `${g.px}px`;
      worldEl.style.top = '0px';
      worldEl.style.width = `${g.pw}px`;
      worldEl.style.height = `${g.ph}px`;

      // Facade halves
      leftHalfEl.style.width = `${g.halfWidth}px`;
      rightHalfEl.style.width = `${g.halfWidth}px`;

      leftFacadeImgEl.style.width = `${g.fw}px`;
      leftFacadeImgEl.style.height = `${g.fh}px`;
      leftFacadeImgEl.style.left = `${g.leftImgLeft}px`;
      leftFacadeImgEl.style.top = `${g.facadeTop}px`;

      rightFacadeImgEl.style.width = `${g.fw}px`;
      rightFacadeImgEl.style.height = `${g.fh}px`;
      rightFacadeImgEl.style.left = `${g.rightImgLeft}px`;
      rightFacadeImgEl.style.top = `${g.facadeTop}px`;

      // Ledge band & title
      bandEl.style.height = `${g.bandHeight}px`;
      titleEl.style.fontSize = `${g.titleFontSize}px`;
      titleEl.style.top = `${g.titleTop}px`;
    };

    applyDomGeometry(geom);
    bandEl.style.transform = `translate3d(0, ${LEDGE_LUT[0] * geom.H}px, 0)`;

    const urls = getAssetUrls(geom.W, geom.H);
    leftFacadeImgEl.src = urls.facade;
    rightFacadeImgEl.src = urls.facade;
    bandEl.style.backgroundImage = `url("${urls.ledgeBand}")`;
    dayPlateEl.src = urls.dayStreet;
    nightPlateEl.src = urls.nightStreet;

    const hideFacadeBlocks = () => {
      leftHalfEl.style.visibility = 'hidden';
      rightHalfEl.style.visibility = 'hidden';
      layersEl.style.clipPath = '';
    };

    if (reducedMotion) {
      hideFacadeBlocks();
    }

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      if (!fallbackMode && !introDone && !reducedMotion) {
        const T = (now - introStart) / 1000 - INTRO_HOLD_S;
        const s = sampleLUT(FACADE_S_LUT, T * 30);
        const shiftPx = s * geom.W;
        const blocksGone = shiftPx > geom.W / 2 + 2;

        if (blocksGone) {
          hideFacadeBlocks();
        } else {
          leftHalfEl.style.visibility = 'visible';
          rightHalfEl.style.visibility = 'visible';
          leftHalfEl.style.transform = `translate3d(${-shiftPx}px, 0, 0)`;
          rightHalfEl.style.transform = `translate3d(${shiftPx}px, 0, 0)`;

          const halfWin = Math.max(
            0,
            (WINDOW_GAP_FRAC + s - WINDOW_MARGIN_FRAC) * geom.W
          );
          const clipX = Math.max(0, geom.W / 2 - halfWin);
          layersEl.style.clipPath =
            clipX > 0 ? `inset(0 ${clipX}px 0 ${clipX}px)` : '';
        }

        for (let i = 0; i < geom.pieces.length; i++) {
          const piece = geom.pieces[i];
          const p = sampleLUT(PIECE_P_LUT, (T + piece.lead) * 30);
          pieceOffsets[i] = piece.dir * (1 - p) * piece.travel;
        }

        if (T >= INTRO_END_T) {
          introDone = true;
          hideFacadeBlocks();
          pieceOffsets.fill(0);
        }
      } else {
        hideFacadeBlocks();
        pieceOffsets.fill(0);
      }

      const target = introDone ? getScrollProgress() : 0;

      if (reducedMotion) {
        sCur = target;
        sVel = 0;
      } else {
        const omega2 = SPRING_OMEGA * SPRING_OMEGA;
        const a = omega2 * (target - sCur) - 2 * SPRING_OMEGA * sVel;
        sVel += a * dt;
        sCur += sVel * dt;

        if (Math.abs(target - sCur) < 1e-4 && Math.abs(sVel) < 1e-4) {
          sCur = target;
          sVel = 0;
        }
      }

      const sClamped = Math.max(0, Math.min(1, sCur));
      const k = 113 + sClamped * 35;
      const nightAmount = sampleLUT(NIGHT_LUT, k - 113);
      const pan = sampleLUT(PAN_LUT, k - 116);
      const ledgeTop = sampleLUT(LEDGE_LUT, k - 137);

      if (fallbackMode) {
        worldEl.style.transform = `translate3d(0, ${-0.2 * pan * geom.H}px, 0)`;
        nightPlateEl.style.opacity = String(nightAmount);
      } else if (renderer) {
        renderer.render(geom, pieceOffsets, pan, nightAmount);
      }

      bandEl.style.transform = `translate3d(0, ${ledgeTop * geom.H}px, 0)`;

      const springSettled =
        reducedMotion ||
        (Math.abs(target - sCur) < 1e-4 && Math.abs(sVel) < 1e-4);

      return !introDone || !springSettled;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed) return;
      const shouldContinue = renderFrame(now);
      if (shouldContinue && !disposed) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleLoop = () => {
      if (disposed || (!ready && !fallbackMode)) return;
      if (!rafId) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const activateFallback = () => {
      if (disposed || ready || fallbackMode) return;
      fallbackMode = true;
      introDone = true;
      worldEl.classList.add('is-fallback');
      layersEl.style.display = 'none';
      hideFacadeBlocks();
      if (reducedMotion) {
        sCur = getScrollProgress();
        sVel = 0;
      }
      renderFrame(performance.now());
      scheduleLoop();
    };

    fallbackTimer = window.setTimeout(activateFallback, 9000);

    const fontsReady =
      document.fonts && document.fonts.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => window.setTimeout(resolve, 4000)),
          ])
        : Promise.resolve();

    Promise.all([
      loadAndDecodeImage(urls.dayStreet),
      loadAndDecodeImage(urls.nightStreet),
      loadAndDecodeImage(urls.facade),
      loadAndDecodeImage(urls.ledgeBand),
      fontsReady,
    ])
      .then(([dayImg, nightImg]) => {
        if (disposed || fallbackMode) return;
        window.clearTimeout(fallbackTimer);

        geom = measureHero();
        applyDomGeometry(geom);
        renderer = createStreetRenderer(layersEl, dayImg, nightImg, geom);
        ready = true;

        if (reducedMotion) {
          introDone = true;
          hideFacadeBlocks();
          sCur = getScrollProgress();
          sVel = 0;
          renderFrame(performance.now());
        } else {
          introStart = performance.now();
          lastFrameTime = introStart;
          renderFrame(introStart);
          scheduleLoop();
        }
      })
      .catch(() => {
        if (disposed) return;
        window.clearTimeout(fallbackTimer);
        activateFallback();
      });

    const onScroll = () => {
      scheduleLoop();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (disposed) return;
        geom = measureHero();
        applyDomGeometry(geom);
        if (renderer) {
          renderer.resize(geom);
        }
        if (ready || fallbackMode) {
          renderFrame(performance.now());
          scheduleLoop();
        }
      }, 120);
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion && (ready || fallbackMode)) {
        introDone = true;
        hideFacadeBlocks();
        sCur = getScrollProgress();
        sVel = 0;
        renderFrame(performance.now());
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    motionQuery.addEventListener('change', onReducedMotionChange);

    return () => {
      disposed = true;
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(resizeTimer);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onReducedMotionChange);
      if (renderer) {
        renderer.destroy();
        renderer = null;
      }
    };
  }, []);

  const handleNavLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
  };

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="track">
      <main className="hero" ref={heroRef}>
        <div className="world" ref={worldRef} aria-hidden="true">
          <img
            ref={dayPlateRef}
            className="plate-day"
            alt=""
            crossOrigin="anonymous"
            decoding="async"
          />
          <img
            ref={nightPlateRef}
            className="plate-night"
            alt=""
            crossOrigin="anonymous"
            decoding="async"
          />
        </div>

        <div id="layers" ref={layersRef} aria-hidden="true" />

        <div className="band" ref={bandRef}>
          <h1 className="title" ref={titleRef}>
            NOCHE VIVA
          </h1>
        </div>

        <div className="half l" ref={leftHalfRef} aria-hidden="true">
          <img
            ref={leftFacadeImgRef}
            alt=""
            crossOrigin="anonymous"
            decoding="async"
          />
        </div>

        <div className="half r" ref={rightHalfRef} aria-hidden="true">
          <img
            ref={rightFacadeImgRef}
            alt=""
            crossOrigin="anonymous"
            decoding="async"
          />
        </div>

        <nav className="nv-nav" aria-label="Primary">
          <div className="nv-nav-group">
            {LEFT_LINKS.map((label) => (
              <a
                key={label}
                href="#"
                className="nv-nav-link"
                onClick={handleNavLinkClick}
              >
                {label}
              </a>
            ))}
          </div>

          <a
            href="#"
            className="nv-nav-logo"
            aria-label="Noche Viva home"
            onClick={handleLogoClick}
          >
            <svg viewBox="0 0 44 50" fill="currentColor" aria-hidden="true">
              <path d="M4 50V20C4 9 12 2 22 2s18 7 18 18v30h-7V20c0-6.6-4.9-11-11-11S11 13.4 11 20v30z" />
              <circle cx="22" cy="24" r="5.5" />
              <path d="M16 50V36h12v14h-4.5v-9.5h-3V50z" />
            </svg>
          </a>

          <div className="nv-nav-group">
            {RIGHT_LINKS.map((label) => (
              <a
                key={label}
                href="#"
                className="nv-nav-link"
                onClick={handleNavLinkClick}
              >
                {label}
              </a>
            ))}
          </div>
        </nav>
      </main>
    </div>
  );
}

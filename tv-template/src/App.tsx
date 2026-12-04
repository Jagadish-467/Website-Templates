/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';

// Clip and asset URLs
const VIDEO_1080P = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/abdab52e-bb1b-477d-ae7c-26c5f8915433.mp4';
const VIDEO_720P = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/15017aa7-135b-471f-a8a1-42a208bc61b2.mp4';
const POSTER_URL = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/af6deff1-d678-4dc6-ae24-2880b16cdb20.jpg';

// Coordinate constants in the clip's 1920x1080 frame
const CLIP_W = 1920;
const CLIP_H = 1080;
// Screen rectangle: (806, 505) to (1077, 724)
const SCREEN_X1 = 806;
const SCREEN_Y1 = 505;
const SCREEN_X2 = 1077;
const SCREEN_Y2 = 724;
// CRT collapse point of light: (945, 594)
const COLLAPSE_POINT = { x: 945, y: 594 };

// 22 star glints positioned in the sky area of the 1920x1080 frame
const STAR_GLINTS = [
  // 10 initial daytime stars (faint glints)
  { vx: 180, vy: 110, size: 2.8, phase: 0.2, speed: 1.4 },
  { vx: 380, vy: 160, size: 3.4, phase: 1.7, speed: 1.1 },
  { vx: 590, vy: 95, size: 2.4, phase: 2.9, speed: 1.6 },
  { vx: 810, vy: 140, size: 3.6, phase: 0.8, speed: 0.9 },
  { vx: 1120, vy: 105, size: 3.2, phase: 2.1, speed: 1.3 },
  { vx: 1340, vy: 155, size: 2.6, phase: 3.4, speed: 1.5 },
  { vx: 1510, vy: 85, size: 3.8, phase: 1.2, speed: 1.0 },
  { vx: 1720, vy: 130, size: 2.5, phase: 2.8, speed: 1.7 },
  { vx: 940, vy: 80, size: 3.0, phase: 0.5, speed: 1.2 },
  { vx: 260, vy: 230, size: 2.7, phase: 1.9, speed: 1.4 },

  // 12 additional stars appearing as the sky reaches night
  { vx: 120, vy: 190, size: 2.9, phase: 0.7, speed: 1.3 },
  { vx: 470, vy: 210, size: 3.1, phase: 2.4, speed: 1.1 },
  { vx: 680, vy: 170, size: 2.3, phase: 3.1, speed: 1.8 },
  { vx: 890, vy: 220, size: 3.5, phase: 1.5, speed: 0.9 },
  { vx: 1040, vy: 185, size: 2.7, phase: 2.6, speed: 1.4 },
  { vx: 1240, vy: 225, size: 3.3, phase: 0.3, speed: 1.2 },
  { vx: 1430, vy: 180, size: 2.5, phase: 1.8, speed: 1.6 },
  { vx: 1620, vy: 215, size: 3.7, phase: 2.2, speed: 1.0 },
  { vx: 1810, vy: 190, size: 2.6, phase: 0.9, speed: 1.5 },
  { vx: 70, vy: 80, size: 2.4, phase: 3.3, speed: 1.7 },
  { vx: 1670, vy: 70, size: 3.0, phase: 1.1, speed: 1.3 },
  { vx: 750, vy: 65, size: 2.8, phase: 2.5, speed: 1.2 },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function App() {
  const footerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phoneSkyCanvasRef = useRef<HTMLCanvasElement>(null);
  const powerOWrapRef = useRef<HTMLSpanElement>(null);

  // App state: 'ONLINE_ARRIVAL' | 'ONLINE_IDLE' | 'SWITCHING_OFF' | 'OFFLINE_IDLE' | 'SWITCHING_ON'
  const [appState, setAppState] = useState<'ONLINE_ARRIVAL' | 'ONLINE_IDLE' | 'SWITCHING_OFF' | 'OFFLINE_IDLE' | 'SWITCHING_ON'>('ONLINE_ARRIVAL');
  const [hasEntered, setHasEntered] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Refs for tracking animation loops without React re-renders
  const animStateRef = useRef({
    appState: 'ONLINE_ARRIVAL',
    flightStarted: false,
    flightStartTime: 0,
    flightDuration: 780, // 0.78s
    landingActive: false,
    landingStartTime: 0,
    landingDuration: 900, // 0.9s
    litVal: 0,
    currentClipTime: 0.6,
  });

  // Keep animStateRef in sync with appState
  useEffect(() => {
    animStateRef.current.appState = appState;
  }, [appState]);

  // Check reduced motion
  const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Intersection Observer for Arrival Trigger
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (prefersReducedMotion) {
      setHasEntered(true);
      setAppState('ONLINE_IDLE');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEntered(true);
            // Arrival sequence: start video from 0.6s
            const video = videoRef.current;
            if (video) {
              const targetSrc = window.innerWidth <= 900 ? VIDEO_720P : VIDEO_1080P;
              if (video.src !== targetSrc) {
                video.src = targetSrc;
              }
              video.currentTime = 0.6;
              video.play().catch(() => {
                // If autoplay is restricted by browser policy, keep video ready
              });
            }
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(footer);

    // Fallback: If page is loaded with footer in view immediately
    const rect = footer.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setHasEntered(true);
      const video = videoRef.current;
      if (video) {
        const targetSrc = window.innerWidth <= 900 ? VIDEO_720P : VIDEO_1080P;
        if (video.src !== targetSrc) {
          video.src = targetSrc;
        }
        video.currentTime = 0.6;
        video.play().catch(() => {});
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [prefersReducedMotion]);

  // 2. Video Time Updates & State Management
  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const time = video.currentTime;
    animStateRef.current.currentClipTime = time;

    const currentMode = animStateRef.current.appState;

    // During switch-on / arrival: pause at 2.3s steady colour bars
    if ((currentMode === 'ONLINE_ARRIVAL' || currentMode === 'SWITCHING_ON') && time >= 2.3) {
      video.pause();
      setAppState('ONLINE_IDLE');
      setIsOffline(false);
    }

    // During switch-off: trigger flying dot at 4.72s
    if (currentMode === 'SWITCHING_OFF') {
      if (time >= 4.72 && !animStateRef.current.flightStarted) {
        animStateRef.current.flightStarted = true;
        animStateRef.current.flightStartTime = performance.now();
      }

      // Holds on night frame at end
      if (time >= 4.98 || video.ended) {
        video.pause();
        video.currentTime = 5.0;
        setAppState('OFFLINE_IDLE');
        setIsOffline(true);
      }
    }
  }, []);

  // 3. Power Button Click Handler
  const handlePowerClick = () => {
    const currentMode = animStateRef.current.appState;
    const video = videoRef.current;
    if (!video) return;

    // Clicks during the switch-off / flight are ignored
    if (currentMode === 'SWITCHING_OFF' || animStateRef.current.flightStarted) {
      if (!animStateRef.current.landingActive && currentMode !== 'OFFLINE_IDLE') {
        return;
      }
    }

    if (currentMode === 'ONLINE_IDLE') {
      // Go Offline
      setAppState('SWITCHING_OFF');
      animStateRef.current.flightStarted = false;
      animStateRef.current.landingActive = false;
      video.play().catch(() => {});
    } else if (currentMode === 'OFFLINE_IDLE') {
      // Go Back Online: Cut back to 0.6s and replay switch-on to 2.3s
      setAppState('SWITCHING_ON');
      animStateRef.current.flightStarted = false;
      animStateRef.current.landingActive = false;
      animStateRef.current.litVal = 0;
      if (footerRef.current) {
        footerRef.current.style.setProperty('--lit', '0');
      }
      video.currentTime = 0.6;
      video.play().catch(() => {});
    }
  };

  // 4. Main Canvas & Phone Sky Canvas Animation Loop
  useEffect(() => {
    if (prefersReducedMotion) return;

    let animId: number;
    const canvas = canvasRef.current;
    const phoneSkyCanvas = phoneSkyCanvasRef.current;
    const video = videoRef.current;
    const footer = footerRef.current;

    const render = (now: number) => {
      if (!canvas || !footer) {
        animId = requestAnimationFrame(render);
        return;
      }

      const rect = footer.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = rect.width;
      const h = rect.height;

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Mapped cover transform (center bottom)
      const scale = Math.max(w / CLIP_W, h / CLIP_H);
      const rw = CLIP_W * scale;
      const rh = CLIP_H * scale;
      const ox = (w - rw) / 2;
      const oy = h - rh; // center bottom

      const currentMode = animStateRef.current.appState;
      const clipTime = video ? video.currentTime : 2.3;

      // --- A. Scanline Effect (Online Idle) ---
      // A soft white scanline band (~52 px tall, 10% white) sweeps down screen glass every ~1.8s
      // Clipped to screen rectangle (806, 505) to (1077, 724) in 1920x1080 frame
      if (currentMode === 'ONLINE_IDLE') {
        const sx = ox + SCREEN_X1 * scale;
        const sy = oy + SCREEN_Y1 * scale;
        const sw = (SCREEN_X2 - SCREEN_X1) * scale;
        const sh = (SCREEN_Y2 - SCREEN_Y1) * scale;
        const scanH = 52 * scale;

        ctx.save();
        // Clip to CRT glass frame
        ctx.beginPath();
        const cornerR = 6 * scale;
        ctx.roundRect(sx, sy, sw, sh, cornerR);
        ctx.clip();

        // Sweep down every 1.8s
        const sweepPeriod = 1800;
        const sweepProgress = (now % sweepPeriod) / sweepPeriod;
        const scanY = sy - scanH + sweepProgress * (sh + scanH * 2);

        // Faint flicker
        const flicker = 0.82 + Math.random() * 0.28;
        const grad = ctx.createLinearGradient(0, scanY, 0, scanY + scanH);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.10 * flicker).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(sx, scanY, sw, scanH);
        ctx.restore();
      }

      // --- B. Sky Glints Twinkling ---
      // ~10 star glints twinkle during day; grows to ~22 as sky reaches night
      let nightFactor = 0;
      if (currentMode === 'ONLINE_IDLE' || currentMode === 'ONLINE_ARRIVAL') {
        nightFactor = 0;
      } else if (currentMode === 'OFFLINE_IDLE') {
        nightFactor = 1;
      } else if (currentMode === 'SWITCHING_OFF') {
        // Sky turns from day through dusk to night from 2.7s to 4.4s
        nightFactor = Math.max(0, Math.min(1, (clipTime - 2.7) / (4.4 - 2.7)));
      } else if (currentMode === 'SWITCHING_ON') {
        nightFactor = 0;
      }

      const activeGlintCount = Math.round(10 + 12 * nightFactor);

      for (let i = 0; i < activeGlintCount; i++) {
        const star = STAR_GLINTS[i];
        const gx = ox + star.vx * scale;
        const gy = oy + star.vy * scale;

        // Skip if outside viewport
        if (gx < -20 || gx > w + 20 || gy < -20 || gy > h * 0.7) continue;

        const twinkle = Math.sin((now / 1000) * star.speed * Math.PI + star.phase);
        const baseAlpha = nightFactor > 0.5 ? 0.75 : 0.45;
        const alpha = Math.max(0, baseAlpha + twinkle * 0.35);

        if (alpha > 0.05) {
          ctx.save();
          const starSize = star.size * (1 + nightFactor * 0.35) * (scale > 1 ? 1 : 0.9);
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;

          // Center core
          ctx.beginPath();
          ctx.arc(gx, gy, starSize * 0.35, 0, Math.PI * 2);
          ctx.fill();

          // Horizontal spike
          ctx.beginPath();
          ctx.moveTo(gx - starSize * 2.2, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy - starSize * 0.35);
          ctx.quadraticCurveTo(gx, gy, gx + starSize * 2.2, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy + starSize * 0.35);
          ctx.closePath();
          ctx.fill();

          // Vertical spike
          ctx.beginPath();
          ctx.moveTo(gx, gy - starSize * 2.2);
          ctx.quadraticCurveTo(gx, gy, gx + starSize * 0.35, gy);
          ctx.quadraticCurveTo(gx, gy, gx, gy + starSize * 2.2);
          ctx.quadraticCurveTo(gx, gy, gx - starSize * 0.35, gy);
          ctx.closePath();
          ctx.fill();

          ctx.restore();
        }
      }

      // --- C. Glowing Dot Flight (at 4.72s, duration 0.78s) ---
      if (animStateRef.current.flightStarted) {
        const elapsed = now - animStateRef.current.flightStartTime;
        const duration = animStateRef.current.flightDuration;
        const p = Math.min(1, elapsed / duration);
        const t = easeInOutCubic(p);

        // Start point: CRT collapse last point of light at (945, 594)
        const startX = ox + COLLAPSE_POINT.x * scale;
        const startY = oy + COLLAPSE_POINT.y * scale;

        // Target point: center of the power-o
        let targetX = 140;
        let targetY = 95;
        if (powerOWrapRef.current) {
          const oBox = powerOWrapRef.current.getBoundingClientRect();
          targetX = oBox.left + oBox.width / 2 - rect.left;
          targetY = oBox.top + oBox.height / 2 - rect.top;
        }

        // Curved quadratic control point (arcs upward and left)
        const cpX = (startX + targetX) * 0.48 - 40;
        const cpY = Math.min(startY, targetY) - Math.abs(startY - targetY) * 0.32;

        // Quadratic Bézier curve
        const dotX = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * cpX + t * t * targetX;
        const dotY = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * cpY + t * t * targetY;

        // Size: white core with a 6x radial bloom halo, growing and shrinking along the way
        const bloomEnvelope = Math.sin(p * Math.PI);
        const coreRadius = 2.4 + bloomEnvelope * 4.6;
        const haloRadius = coreRadius * 6;

        ctx.save();
        // Radial bloom halo
        const haloGrad = ctx.createRadialGradient(dotX, dotY, 0, dotX, dotY, haloRadius);
        haloGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        haloGrad.addColorStop(0.2, `rgba(225, 240, 255, ${(0.8 * (0.4 + bloomEnvelope * 0.6)).toFixed(2)})`);
        haloGrad.addColorStop(0.55, `rgba(160, 210, 255, ${(0.35 * (0.3 + bloomEnvelope * 0.7)).toFixed(2)})`);
        haloGrad.addColorStop(1, 'rgba(120, 180, 255, 0)');

        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(dotX, dotY, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // White core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(dotX, dotY, coreRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Trigger Landing when flight completes
        if (p >= 1 && !animStateRef.current.landingActive) {
          animStateRef.current.flightStarted = false;
          animStateRef.current.landingActive = true;
          animStateRef.current.landingStartTime = now;
        }
      }

      // --- D. Landing: power-o halo glows (--lit from 0.9 to 0 over 0.9s) ---
      if (animStateRef.current.landingActive) {
        const landingElapsed = now - animStateRef.current.landingStartTime;
        const landingDur = animStateRef.current.landingDuration;
        const landingP = Math.min(1, landingElapsed / landingDur);
        const lit = 0.9 * (1 - landingP);
        animStateRef.current.litVal = lit;

        footer.style.setProperty('--lit', lit.toFixed(4));

        if (landingP >= 1) {
          animStateRef.current.landingActive = false;
          footer.style.setProperty('--lit', '0');
        }
      }

      // --- E. Phone (<= 760px) Sky Canvas Mirror ---
      // Paints the clip's top rows, blurred by 18px and stretched, every frame
      if (w <= 760 && phoneSkyCanvas && video && video.readyState >= 2) {
        if (phoneSkyCanvas.width !== 120 || phoneSkyCanvas.height !== 80) {
          phoneSkyCanvas.width = 120;
          phoneSkyCanvas.height = 80;
        }
        const skyCtx = phoneSkyCanvas.getContext('2d');
        if (skyCtx) {
          const vw = video.videoWidth || 1920;
          // Sample top 18 pixels of the video
          skyCtx.drawImage(video, 0, 0, vw, 18, 0, 0, 120, 80);
        }
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [prefersReducedMotion]);

  return (
    <footer
      ref={footerRef}
      className={`offline-footer-root ${hasEntered ? 'entered' : ''}`}
      aria-label="offline product footer"
    >
      {/* Background Video Scene */}
      <video
        ref={videoRef}
        className="scene-media scene-video"
        playsInline
        muted
        autoPlay={false}
        poster={POSTER_URL}
        onTimeUpdate={handleTimeUpdate}
        preload="auto"
      >
        <source media="(max-width: 900px)" src={VIDEO_720P} type="video/mp4" />
        <source src={VIDEO_1080P} type="video/mp4" />
      </video>

      {/* Static Poster Fallback for Reduced Motion */}
      <img
        src={POSTER_URL}
        alt="Vintage computer on a grassy hill"
        className="scene-media scene-poster"
        style={{ display: 'none' }}
        referrerPolicy="no-referrer"
      />

      {/* Phone Sky Canvas (for screens <= 760px) */}
      <canvas ref={phoneSkyCanvasRef} className="phone-sky-canvas" aria-hidden="true" />

      {/* Foreground Animation Canvas (Scanline, Glints, Flying Dot) */}
      <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />

      {/* Soft Dark Wash Top Tint (top 38%) */}
      <div className="top-tint" aria-hidden="true" />

      {/* Footer Content Grid */}
      <div className="footer-grid">
        {/* Brand Column (528u) */}
        <div className="brand-column rise-elem">
          <button
            type="button"
            className="wordmark-button"
            onClick={handlePowerClick}
            aria-pressed={isOffline}
            aria-label={`Toggle offline power: currently ${isOffline ? 'offline' : 'online'}`}
          >
            {/* Inline SVG Power-o Button */}
            <span ref={powerOWrapRef} className="power-o-wrap" aria-hidden="true">
              <svg className="power-o-svg" viewBox="0 0 50 62" focusable="false">
                <defs>
                  <filter id="halo-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="3.6" result="blur" />
                  </filter>
                </defs>
                {/* Halo ring driven by --lit variable */}
                <g className="halo-glow-layer" style={{ opacity: 'var(--lit, 0)' }}>
                  <circle cx="25" cy="35" r="21" fill="none" stroke="#ffffff" strokeWidth="6" filter="url(#halo-glow)" />
                  <path d="M14.2 22.6 A19 19 0 1 0 35.8 22.6" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" filter="url(#halo-glow)" />
                  <path d="M25 6.5 V33" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" filter="url(#halo-glow)" />
                </g>
                {/* Main Power-o Symbol */}
                <path
                  d="M14.2 22.6 A19 19 0 1 0 35.8 22.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
                <path
                  d="M25 6.5 V33"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="wordmark-letters">ffline</span>
          </button>

          <p className="brand-tagline">
            Everything you need to know before you finally log off
          </p>

          <p className="brand-copyright">
            © 2026 OFFLINE, Inc. All rights reserved.
          </p>
        </div>

        {/* Link Column 1: Platform (404u) */}
        <div className="link-column rise-elem">
          <h2 className="link-heading">Platform</h2>
          <ul className="link-list">
            <li><a href="#manifesto" className="nav-link">Manifesto</a></li>
            <li><a href="#how-it-works" className="nav-link">How it works</a></li>
            <li><a href="#pricing" className="nav-link">Pricing</a></li>
            <li><a href="#faq" className="nav-link">FAQ</a></li>
          </ul>
        </div>

        {/* Link Column 2: About (404u) */}
        <div className="link-column rise-elem">
          <h2 className="link-heading">About</h2>
          <ul className="link-list">
            <li><a href="#about" className="nav-link">About</a></li>
            <li><a href="#careers" className="nav-link">Careers</a></li>
            <li><a href="#privacy" className="nav-link">Privacy Policy</a></li>
            <li><a href="#cookies" className="nav-link">Cookie Policy</a></li>
          </ul>
        </div>

        {/* Link Column 3: Social Media (rest) */}
        <div className="link-column rise-elem">
          <h2 className="link-heading">Social Media</h2>
          <ul className="link-list">
            <li><a href="https://linkedin.com" target="_blank" rel="noreferrer" className="nav-link">LinkedIn</a></li>
            <li><a href="https://instagram.com" target="_blank" rel="noreferrer" className="nav-link">Instagram</a></li>
            <li><a href="https://tiktok.com" target="_blank" rel="noreferrer" className="nav-link">TikTok</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

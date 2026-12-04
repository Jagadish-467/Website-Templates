/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  X,
  Sparkles,
  Check,
  ShieldCheck,
  Ruler,
  Layers,
  Award,
  Rotate3d,
} from 'lucide-react';

interface FigurineData {
  src: string;
  bg: string;
  panel: string;
  title: string;
  series: string;
  edition: string;
  dimensions: string;
  scale: string;
  finish: string;
  certificate: string;
  description: string;
}

const IMAGES: FigurineData[] = [
  {
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/1.02464a56.png',
    bg: '#F4845F',
    panel: '#F79B7F',
    title: 'SOLAR DINO',
    series: 'Series 01 · Solar Surge',
    edition: '#084 / 350 Hand-Numbered',
    dimensions: '22 cm × 14 cm × 16 cm',
    scale: '1:8 Master Scale',
    finish: 'Hand-Cast Vinyl & Soft-Touch Matte Enamel',
    certificate: 'NFC Encrypted 3D Certificate',
    description:
      'A blazing prehistoric streetwear scout engineered with thermal reactor plating, high-definition graffiti detailing, and signature flame accents.',
  },
  {
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/2.b977faab.png',
    bg: '#6BBF7A',
    panel: '#85CC92',
    title: 'MOSSY SENTINEL',
    series: 'Series 01 · Bio-Titan',
    edition: '#119 / 350 Hand-Numbered',
    dimensions: '24 cm × 15 cm × 18 cm',
    scale: '1:8 Master Scale',
    finish: 'Textured Resin & Emerald Patina Coating',
    certificate: 'NFC Encrypted 3D Certificate',
    description:
      'Forged from subterranean lichen-infused stone, sculpted with ancient biomechanical contours and moss-flecked streetwear armor.',
  },
  {
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/3.4df853b4.png',
    bg: '#E882B4',
    panel: '#ED9DC4',
    title: 'NEO BLUSH BOT',
    series: 'Series 01 · Cyber Blossom',
    edition: '#204 / 350 Hand-Numbered',
    dimensions: '20 cm × 13 cm × 15 cm',
    scale: '1:8 Master Scale',
    finish: 'Pearl Rose Gloss & Satin Poly-Chassis',
    certificate: 'NFC Encrypted 3D Certificate',
    description:
      'Ultra-stylized cybernetic companion featuring radiant magenta highlights, magnetic display accessories, and weighted counterbalanced base.',
  },
  {
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/4.4457fbce.png',
    bg: '#6EB5FF',
    panel: '#8DC4FF',
    title: 'AERO MECHA',
    series: 'Series 01 · Stratosphere',
    edition: '#037 / 350 Hand-Numbered',
    dimensions: '23 cm × 14 cm × 17 cm',
    scale: '1:8 Master Scale',
    finish: 'Matte Sky Enamel & Arctic Ceramic Trim',
    certificate: 'NFC Encrypted 3D Certificate',
    description:
      'High-altitude aerodynamic sentinel with atmospheric intake horns, wind-tunnel sculpted chunky boots, and satin porcelain finish.',
  },
];

// SVG fractalNoise data URI per specification:
// baseFrequency=0.9, numOctaves=4, opacity 0.08 inside SVG
const GRAIN_DATA_URI =
  'data:image/svg+xml,%3Csvg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"%3E%3Cfilter id="noiseFilter"%3E%3CfeTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/%3E%3C/filter%3E%3Crect width="100%25" height="100%25" filter="url(%23noiseFilter)" opacity="0.08"/%3E%3C/svg%3E';

type Role = 'center' | 'left' | 'right' | 'back';

export default function App() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isOrdered, setIsOrdered] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});

  const touchStartXRef = useRef<number | null>(null);
  const animationTimerRef = useRef<number | null>(null);

  // Preload all 4 images on mount via new Image()
  useEffect(() => {
    IMAGES.forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });
  }, []);

  // Window resize listener to update isMobile (< 640px)
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Navigation logic with 650ms lock
  const navigate = useCallback(
    (direction: 'next' | 'prev') => {
      if (isAnimating) return;

      setIsAnimating(true);
      setActiveIndex((prev) => {
        if (direction === 'next') {
          return (prev + 1) % 4;
        } else {
          return (prev + 3) % 4;
        }
      });

      if (animationTimerRef.current) {
        window.clearTimeout(animationTimerRef.current);
      }
      animationTimerRef.current = window.setTimeout(() => {
        setIsAnimating(false);
      }, 650);
    },
    [isAnimating]
  );

  // Jump to specific figurine directly
  const jumpToIndex = useCallback(
    (targetIndex: number) => {
      if (isAnimating || targetIndex === activeIndex) return;
      setIsAnimating(true);
      setActiveIndex(targetIndex);
      if (animationTimerRef.current) {
        window.clearTimeout(animationTimerRef.current);
      }
      animationTimerRef.current = window.setTimeout(() => {
        setIsAnimating(false);
      }, 650);
    },
    [isAnimating, activeIndex]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen) {
        if (e.key === 'Escape') {
          setIsModalOpen(false);
        } else if (e.key === 'ArrowRight') {
          navigate('next');
        } else if (e.key === 'ArrowLeft') {
          navigate('prev');
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        navigate('next');
      } else if (e.key === 'ArrowLeft') {
        navigate('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, isModalOpen]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartXRef.current - touchEndX;

    if (Math.abs(diff) > 45) {
      if (diff > 0) {
        navigate('next');
      } else {
        navigate('prev');
      }
    }
    touchStartXRef.current = null;
  };

  // Roles derived from activeIndex:
  // center = activeIndex
  // left = (activeIndex + 3) % 4
  // right = (activeIndex + 1) % 4
  // back = (activeIndex + 2) % 4
  const getRole = (index: number): Role => {
    if (index === activeIndex) return 'center';
    if (index === (activeIndex + 3) % 4) return 'left';
    if (index === (activeIndex + 1) % 4) return 'right';
    return 'back';
  };

  // Per-role styling
  const getItemStyle = (role: Role): React.CSSProperties => {
    switch (role) {
      case 'center':
        return {
          transform: `translateX(-50%) scale(${isMobile ? 1.25 : 1.68})`,
          filter: 'blur(0px)',
          opacity: 1,
          zIndex: 20,
          left: '50%',
          height: isMobile ? '60%' : '92%',
          bottom: isMobile ? '22%' : 0,
          cursor: 'pointer',
        };
      case 'left':
        return {
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(2px)',
          opacity: 0.85,
          zIndex: 10,
          left: isMobile ? '20%' : '30%',
          height: isMobile ? '16%' : '28%',
          bottom: isMobile ? '32%' : '12%',
          cursor: 'pointer',
        };
      case 'right':
        return {
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(2px)',
          opacity: 0.85,
          zIndex: 10,
          left: isMobile ? '80%' : '70%',
          height: isMobile ? '16%' : '28%',
          bottom: isMobile ? '32%' : '12%',
          cursor: 'pointer',
        };
      case 'back':
        return {
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(4px)',
          opacity: 1,
          zIndex: 5,
          left: '50%',
          height: isMobile ? '13%' : '22%',
          bottom: isMobile ? '32%' : '12%',
          cursor: 'default',
        };
    }
  };

  const currentFigurine = IMAGES[activeIndex];

  const handleItemClick = (role: Role) => {
    if (role === 'left') {
      navigate('prev');
    } else if (role === 'right') {
      navigate('next');
    } else if (role === 'center') {
      setIsModalOpen(true);
    }
  };

  const handleOrder = () => {
    setIsOrdered(true);
    setTimeout(() => {
      setIsOrdered(false);
    }, 2800);
  };

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{
        backgroundColor: currentFigurine.bg,
        transition: 'background-color 650ms cubic-bezier(0.4, 0, 0.2, 1)',
        fontFamily: "'Inter', sans-serif",
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="relative w-full"
        style={{ height: '100vh', overflow: 'hidden' }}
      >
        {/* 1. Grain overlay (absolute inset-0 pointer-events-none, zIndex 50) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 50,
            opacity: 0.4,
            backgroundImage: `url('${GRAIN_DATA_URI}')`,
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat',
          }}
          aria-hidden="true"
        />

        {/* 2. Giant ghost text "3D SHAPE" (absolute inset-x-0 flex items-center justify-center, zIndex 2, top: 18%) */}
        <div
          className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none"
          style={{
            top: '18%',
            zIndex: 2,
          }}
          aria-hidden="true"
        >
          <span
            style={{
              fontFamily: "'Anton', sans-serif",
              fontSize: 'clamp(90px, 28vw, 380px)',
              fontWeight: 900,
              color: '#FFFFFF',
              opacity: 1,
              lineHeight: 1,
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            3D SHAPE
          </span>
        </div>

        {/* 3. Top-left brand label "TOONHUB" (absolute top-6 left-4 sm:left-8, zIndex 60) */}
        <div
          className="absolute top-6 left-4 sm:left-8 flex items-center gap-2.5"
          style={{ zIndex: 60 }}
        >
          <span
            className="text-xs font-semibold uppercase text-white"
            style={{
              opacity: 0.9,
              letterSpacing: '0.18em',
            }}
          >
            TOONHUB
          </span>
          <span
            className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full text-white/90 border border-white/30 hidden sm:inline-block"
            style={{ letterSpacing: '0.08em' }}
          >
            0{activeIndex + 1} / 04
          </span>
        </div>

        {/* 4. Carousel (absolute inset-0, zIndex 3) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ zIndex: 3 }}
          role="region"
          aria-label="3D Figurine Showcase Carousel"
        >
          {IMAGES.map((item, index) => {
            const role = getRole(index);
            const roleStyle = getItemStyle(role);
            const isCenter = role === 'center';

            return (
              <div
                key={index}
                onClick={() => handleItemClick(role)}
                title={
                  role === 'left'
                    ? 'Previous character'
                    : role === 'right'
                    ? 'Next character'
                    : role === 'center'
                    ? 'Click to inspect collector edition'
                    : undefined
                }
                style={{
                  position: 'absolute',
                  aspectRatio: '0.6 / 1',
                  transition:
                    'transform 650ms cubic-bezier(0.4, 0, 0.2, 1), filter 650ms cubic-bezier(0.4, 0, 0.2, 1), opacity 650ms cubic-bezier(0.4, 0, 0.2, 1), left 650ms cubic-bezier(0.4, 0, 0.2, 1), height 650ms cubic-bezier(0.4, 0, 0.2, 1), bottom 650ms cubic-bezier(0.4, 0, 0.2, 1)',
                  willChange: 'transform, filter, opacity, left, height, bottom',
                  ...roleStyle,
                }}
              >
                {!imageErrorMap[index] ? (
                  <img
                    src={item.src}
                    alt={item.title}
                    draggable={false}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      setImageErrorMap((prev) => ({ ...prev, [index]: true }));
                    }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'bottom center',
                      filter: isCenter
                        ? 'drop-shadow(0 25px 35px rgba(0,0,0,0.35))'
                        : 'drop-shadow(0 15px 20px rgba(0,0,0,0.22))',
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-end pb-8 text-white/90">
                    <div
                      className="w-40 h-52 rounded-3xl border-4 border-white/40 flex flex-col items-center justify-center p-4 text-center"
                      style={{
                        background: `linear-gradient(180deg, ${item.panel} 0%, rgba(255,255,255,0.15) 100%)`,
                        backdropFilter: 'blur(8px)',
                      }}
                    >
                      <Sparkles className="w-12 h-12 mb-3 text-white" />
                      <span className="font-bold text-sm tracking-wider uppercase">
                        {item.title}
                      </span>
                      <span className="text-[11px] text-white/70 mt-1">
                        3D Figurine
                      </span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 5. Bottom-left text + nav buttons (absolute bottom-6 left-4 sm:bottom-20 sm:left-24, zIndex 60, maxWidth: 320px) */}
        <div
          className="absolute bottom-6 left-4 sm:bottom-20 sm:left-24 flex flex-col"
          style={{
            zIndex: 60,
            maxWidth: '320px',
          }}
        >
          <p
            className="font-bold uppercase tracking-widest mb-2 sm:mb-3 text-base sm:text-[22px] text-white"
            style={{
              opacity: 0.95,
              letterSpacing: '0.02em',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.15)',
            }}
          >
            TOONHUB FIGURINES
          </p>

          <p
            className="hidden sm:block text-xs sm:text-sm text-white mb-4 sm:mb-5"
            style={{
              opacity: 0.85,
              lineHeight: 1.6,
              textShadow: '0 1px 6px rgba(0, 0, 0, 0.15)',
            }}
          >
            The artwork is stunning, shipped fully prepared. The finish is a vision,
            the 3D craft is flawless. Many thanks! Wishing you the win. Order now.
          </p>

          {/* Nav buttons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigate('prev')}
              disabled={isAnimating}
              aria-label="Previous character figurine"
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white border-2 border-white transition-all duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: 'transparent',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.08)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ArrowLeft size={26} strokeWidth={2.25} />
            </button>

            <button
              type="button"
              onClick={() => navigate('next')}
              disabled={isAnimating}
              aria-label="Next character figurine"
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white border-2 border-white transition-all duration-150 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 active:scale-95 cursor-pointer"
              style={{
                backgroundColor: 'transparent',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.08)';
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              <ArrowRight size={26} strokeWidth={2.25} />
            </button>
          </div>
        </div>

        {/* 6. Bottom-right link "DISCOVER IT" (absolute bottom-6 right-4 sm:bottom-20 sm:right-10, zIndex 60) */}
        <div
          className="absolute bottom-6 right-4 sm:bottom-20 sm:right-10"
          style={{ zIndex: 60 }}
        >
          <a
            href="#discover"
            onClick={(e) => {
              e.preventDefault();
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 sm:gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg px-2 py-1 cursor-pointer"
            style={{
              fontFamily: "'Anton', sans-serif",
              fontSize: 'clamp(20px, 4vw, 56px)',
              fontWeight: 400,
              color: '#FFFFFF',
              opacity: 0.95,
              letterSpacing: '-0.02em',
              lineHeight: 1,
              textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'opacity 200ms ease, transform 200ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'translateX(4px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.95';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            <span>DISCOVER IT</span>
            <ArrowRight
              className="w-5 h-5 sm:w-8 sm:h-8 transition-transform duration-200 group-hover:translate-x-1"
              strokeWidth={2.25}
            />
          </a>
        </div>
      </div>

      {/* Upgraded Collector Figurine Card (Thematic TOONHUB Blister Pack Experience) */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-character-title"
          className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl text-white rounded-[32px] sm:rounded-[38px] border-2 sm:border-[3px] border-white/80 overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: currentFigurine.panel,
              backgroundImage: `linear-gradient(135deg, ${currentFigurine.panel} 0%, ${currentFigurine.bg} 100%)`,
              boxShadow:
                '0 30px 70px -10px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.25) inset',
              transition: 'background-color 500ms ease, background-image 500ms ease',
            }}
          >
            {/* Grain overlay for tactile package feel */}
            <div
              className="absolute inset-0 pointer-events-none rounded-[30px] sm:rounded-[36px]"
              style={{
                zIndex: 1,
                opacity: 0.35,
                backgroundImage: `url('${GRAIN_DATA_URI}')`,
                backgroundSize: '200px 200px',
                backgroundRepeat: 'repeat',
              }}
              aria-hidden="true"
            />

            {/* Giant watermark number behind the card content */}
            <div
              className="absolute right-4 bottom-2 sm:right-10 sm:bottom-0 pointer-events-none select-none text-white/10 font-anton leading-none text-[160px] sm:text-[280px]"
              style={{ zIndex: 1 }}
              aria-hidden="true"
            >
              0{activeIndex + 1}
            </div>

            {/* Main Content Layout */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
              {/* Left Column: 3D Figurine Showcase Stage */}
              <div className="md:col-span-5 p-5 sm:p-7 flex flex-col justify-between items-center relative border-b md:border-b-0 md:border-r border-white/25 bg-black/10">
                {/* Stage top tags */}
                <div className="w-full flex items-center justify-between text-xs tracking-wider font-semibold uppercase">
                  <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white text-[11px]">
                    Collector Spec
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSpinning((prev) => !prev)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/30 border border-white/30 text-[11px] text-white transition-colors cursor-pointer"
                    title="Toggle slight turntable float"
                  >
                    <Rotate3d className="w-3.5 h-3.5" />
                    <span>{isSpinning ? 'Static' : 'Float 3D'}</span>
                  </button>
                </div>

                {/* Figurine Center Stage */}
                <div className="relative my-3 sm:my-5 w-full flex items-center justify-center h-64 sm:h-76 md:h-84">
                  {/* Subtle radial glow behind character */}
                  <div
                    className="absolute w-48 h-48 rounded-full bg-white/25 blur-2xl pointer-events-none"
                    aria-hidden="true"
                  />

                  {/* Character Image */}
                  {!imageErrorMap[activeIndex] ? (
                    <img
                      src={currentFigurine.src}
                      alt={currentFigurine.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className={`h-full max-h-full object-contain filter drop-shadow-[0_20px_25px_rgba(0,0,0,0.35)] transition-transform duration-500 ${
                        isSpinning ? 'animate-bounce' : 'hover:scale-105'
                      }`}
                    />
                  ) : (
                    <div className="w-40 h-52 rounded-3xl border-2 border-white/50 flex flex-col items-center justify-center p-4 text-center bg-white/20">
                      <Sparkles className="w-12 h-12 mb-3 text-white" />
                      <span className="font-bold text-sm tracking-wider uppercase">
                        {currentFigurine.title}
                      </span>
                    </div>
                  )}

                  {/* Ground shadow beneath feet */}
                  <div
                    className="absolute bottom-1 w-36 h-4 bg-black/25 rounded-full blur-md pointer-events-none"
                    aria-hidden="true"
                  />
                </div>

                {/* Quick figurine switcher pills */}
                <div className="w-full flex items-center justify-center gap-2 pt-2">
                  {IMAGES.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => jumpToIndex(i)}
                      aria-label={`Select figurine 0${i + 1}: ${img.title}`}
                      className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all duration-200 cursor-pointer flex items-center justify-center ${
                        i === activeIndex
                          ? 'border-white scale-110 shadow-md ring-2 ring-white/50'
                          : 'border-white/40 opacity-70 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{ backgroundColor: img.panel }}
                    >
                      <img
                        src={img.src}
                        alt=""
                        className="w-full h-full object-contain p-0.5"
                        draggable={false}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: Details, Specifications & Purchase Action */}
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
                {/* Header row: Series & Close button */}
                <div>
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold tracking-widest text-white/90 uppercase">
                        TOONHUB FIGURINES
                      </span>
                      <span className="text-white/40">·</span>
                      <span className="text-xs tracking-wider text-white/80 font-medium">
                        {currentFigurine.series}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      aria-label="Close details"
                      className="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-white hover:scale-108 hover:bg-white/20 transition-all duration-150 active:scale-95 cursor-pointer shrink-0"
                    >
                      <X size={20} strokeWidth={2.25} />
                    </button>
                  </div>

                  {/* Character Title in Anton font matching TOONHUB */}
                  <h2
                    id="modal-character-title"
                    className="text-4xl sm:text-5xl text-white uppercase tracking-tight leading-none mb-3"
                    style={{
                      fontFamily: "'Anton', sans-serif",
                      textShadow: '0 2px 10px rgba(0, 0, 0, 0.12)',
                    }}
                  >
                    {currentFigurine.title}
                  </h2>

                  {/* Narrative Bio */}
                  <p className="text-sm text-white/90 leading-relaxed mb-6 font-normal">
                    {currentFigurine.description}
                  </p>

                  {/* Specifications Matrix */}
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mb-6">
                    <div className="p-3 sm:p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 flex items-start gap-3">
                      <Ruler className="w-4 h-4 text-white/80 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-white/60 tracking-wider">
                          Dimensions & Scale
                        </div>
                        <div className="text-xs font-semibold text-white mt-0.5">
                          {currentFigurine.dimensions}
                        </div>
                        <div className="text-[11px] text-white/75">{currentFigurine.scale}</div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 flex items-start gap-3">
                      <Award className="w-4 h-4 text-white/80 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-white/60 tracking-wider">
                          Edition Allocation
                        </div>
                        <div className="text-xs font-semibold text-white mt-0.5">
                          {currentFigurine.edition}
                        </div>
                        <div className="text-[11px] text-white/75">Verified Batch 01</div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 flex items-start gap-3">
                      <Layers className="w-4 h-4 text-white/80 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-white/60 tracking-wider">
                          Finish & Texture
                        </div>
                        <div className="text-xs font-semibold text-white mt-0.5">
                          {currentFigurine.finish}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 flex items-start gap-3">
                      <ShieldCheck className="w-4 h-4 text-white/80 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-semibold text-white/60 tracking-wider">
                          Authenticity
                        </div>
                        <div className="text-xs font-semibold text-white mt-0.5">
                          {currentFigurine.certificate}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Controls & Acquisition Button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  {/* Previous / Next navigation inside modal */}
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => navigate('prev')}
                      disabled={isAnimating}
                      aria-label="Previous figurine"
                      className="w-11 h-11 rounded-full border-2 border-white flex items-center justify-center text-white hover:scale-105 hover:bg-white/20 transition-all active:scale-95 cursor-pointer disabled:opacity-40"
                    >
                      <ArrowLeft size={18} strokeWidth={2.25} />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('next')}
                      disabled={isAnimating}
                      aria-label="Next figurine"
                      className="w-11 h-11 rounded-full border-2 border-white flex items-center justify-center text-white hover:scale-105 hover:bg-white/20 transition-all active:scale-95 cursor-pointer disabled:opacity-40"
                    >
                      <ArrowRight size={18} strokeWidth={2.25} />
                    </button>
                  </div>

                  {/* Primary Acquisition Button */}
                  <button
                    type="button"
                    onClick={handleOrder}
                    disabled={isOrdered}
                    className="w-full flex-1 py-3.5 px-6 rounded-full font-bold text-sm tracking-wide flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.98] shadow-lg border-2 border-white cursor-pointer"
                    style={{
                      backgroundColor: isOrdered ? '#10B981' : '#FFFFFF',
                      color: isOrdered ? '#FFFFFF' : '#111111',
                    }}
                  >
                    {isOrdered ? (
                      <>
                        <Check className="w-4 h-4 text-white stroke-[2.5]" />
                        <span>Reserved in Batch 01 · Added to Bag!</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-neutral-900" />
                        <span className="uppercase" style={{ fontFamily: "'Anton', sans-serif" }}>
                          Acquire Figurine · $189 USD
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

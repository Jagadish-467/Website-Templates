import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Menu, X } from 'lucide-react';

const NAV_ITEMS = ['About Us', 'Programs', 'Reviews', 'FAQ', 'Contacts'];

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260713_234424_b1332b69-2e69-4302-8dbc-40f86846afbd.mp4';

export default function App() {
  const textRef = useRef<HTMLDivElement>(null);
  const [scaleY, setScaleY] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateScale = () => {
      if (textRef.current && textRef.current.offsetHeight > 0) {
        setScaleY(window.innerHeight / textRef.current.offsetHeight);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    document.fonts?.ready.then(updateScale);

    return () => {
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <div
      className="relative w-full h-screen overflow-hidden flex flex-col"
      style={{
        background: 'linear-gradient(to bottom, #FF8233, #FDAC55)',
      }}
    >
      {/* Background "404" Text & White Oval Layer */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-80"
        style={{
          maskImage: 'linear-gradient(to bottom, black 40%, transparent 95%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, black 40%, transparent 95%)',
        }}
      >
        <div
          ref={textRef}
          className="text-white font-black leading-none tracking-tighter whitespace-nowrap select-none"
          style={{
            fontSize: 'clamp(200px, 48vw, 800px)',
            transform: `scale(1.15, ${scaleY * 1.4})`,
            transformOrigin: 'center',
          }}
        >
          404
        </div>
        <div
          className="absolute rounded-full bg-white h-[22vh] sm:h-[26vh] md:h-[50vh]"
          style={{
            width: 'clamp(120px, 20vw, 400px)',
            transform: `scaleY(${scaleY})`,
            transformOrigin: 'center',
          }}
        />
      </div>

      {/* Navigation Bar */}
      <header className="relative z-20 flex items-center justify-between px-4 sm:px-6 md:px-12 py-4 sm:py-5">
        {/* Logo */}
        <a
          href="/"
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 rounded-lg"
        >
          <div className="grid grid-cols-2 gap-0.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
          </div>
          <span className="text-white font-bold text-lg sm:text-xl ml-1 whitespace-nowrap">
            TinyTrails
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={(e) => e.preventDefault()}
              className="px-4 py-1.5 text-sm font-medium rounded-full bg-white text-[#F16524] hover:opacity-90 transition-colors whitespace-nowrap"
            >
              {item}
            </a>
          ))}
        </nav>

        {/* Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-white bg-[#F16524] hover:opacity-90 transition-colors cursor-pointer shrink-0"
        >
          <Menu className="w-4 h-4" />
          <span className="text-sm font-medium hidden sm:inline">Menu</span>
        </button>
      </header>

      {/* Center Video */}
      <div
        className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none"
        style={{ marginTop: 'calc(-6vh - 40px)' }}
      >
        <div className="w-[120vw] h-[85vh] sm:w-[70vw] sm:h-[70vh] md:w-[62vw] md:h-[78vh] shrink-0">
          <video
            src={VIDEO_URL}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-contain pointer-events-none mix-blend-darken"
          />
        </div>
      </div>

      {/* Bottom Content */}
      <main className="relative z-30 mt-auto pb-8 sm:pb-16 flex flex-col items-center text-center px-4">
        <h1 className="text-white text-lg sm:text-xl md:text-2xl font-medium mb-3 sm:mb-4">
          Oops, something went wrong!
        </h1>
        <a
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 sm:px-8 sm:py-4 rounded-full text-white font-semibold text-sm sm:text-base bg-[#F16524] hover:scale-105 hover:shadow-lg transition-all"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>Back to Home</span>
        </a>
      </main>

      {/* Mobile Menu Overlay */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          menuOpen
            ? 'visible pointer-events-auto'
            : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-500 ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Slide-in Panel */}
        <div
          className={`absolute top-0 right-0 h-full w-full sm:w-[380px] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          style={{
            background: 'linear-gradient(135deg, #FF6B1A 0%, #FF9642 100%)',
          }}
        >
          {/* Panel Header */}
          <div className="flex items-center justify-between px-6 py-5">
            <a
              href="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center shrink-0"
            >
              <div className="grid grid-cols-2 gap-0.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-white rounded-full block" />
              </div>
              <span className="text-white font-bold text-lg sm:text-xl ml-1 whitespace-nowrap">
                TinyTrails
              </span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Menu Items */}
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-3 px-6 pt-4"
          >
            {NAV_ITEMS.map((item, i) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={(e) => {
                  e.preventDefault();
                  setMenuOpen(false);
                }}
                className={`px-6 py-4 text-lg font-semibold text-white rounded-2xl bg-white/10 hover:bg-white/20 transition-all duration-300 ${
                  menuOpen
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-4'
                }`}
                style={{
                  transitionDelay: menuOpen ? `${150 + i * 60}ms` : '0ms',
                }}
              >
                {item}
              </a>
            ))}
          </nav>

          {/* Bottom CTA */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <a
              href="/"
              onClick={() => setMenuOpen(false)}
              className={`w-full py-4 rounded-full bg-white font-semibold text-base text-[#F16524] hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-2 ${
                menuOpen
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-4'
              }`}
              style={{
                transitionDelay: menuOpen ? '450ms' : '0ms',
              }}
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

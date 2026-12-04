import React, { useState } from 'react';

export const StaticHeroFallback: React.FC = () => {
  const [view, setView] = useState<'hero' | 'definitions'>('hero');
  const [isOpenStudioHovered, setIsOpenStudioHovered] = useState(false);

  return (
    <div className="relative w-full h-full bg-[#050507] text-white flex flex-col items-center justify-center p-4 md:p-8 select-none">
      {view === 'hero' ? (
        <div className="w-full max-w-[1400px] flex flex-col gap-[14px]">
          {/* Nav Slab */}
          <header className="w-full h-16 bg-[#17171b]/90 border border-white/10 rounded-[14px] px-8 flex items-center justify-between shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 border border-white/80 rotate-45 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white/40" />
              </div>
              <span className="font-semibold text-[15px] tracking-tight">Facet</span>
            </div>
            <nav className="text-[13px] text-white/60 flex items-center gap-2">
              <span>Studio</span>
              <span>·</span>
              <span>Materials</span>
              <span>·</span>
              <span>Pricing</span>
            </nav>
            <div className="text-[13px] text-white/80 font-medium">Sign in</div>
          </header>

          {/* Shard Panel Grid */}
          <main className="relative w-full min-h-[580px] bg-[#17171b]/95 border border-white/10 rounded-[20px] p-10 md:p-14 flex flex-col justify-between shadow-2xl">
            <div className="flex flex-col max-w-2xl">
              <div className="text-[11px] font-medium tracking-[0.22em] text-white/40 mb-5 uppercase">
                REAL-TIME MATERIAL STUDIO
              </div>
              <h1 className="text-5xl md:text-7xl font-medium tracking-tight leading-[0.97] bg-gradient-to-b from-[#dcdce0] to-[#bdbdc3] bg-clip-text text-transparent mb-6">
                Designed<br />in glass.
              </h1>
              <p className="text-white/60 text-sm md:text-base leading-relaxed mb-8 max-w-lg">
                Author dispersion, transmission, and refraction in the browser. Live previews, real materials.
              </p>
              <div className="flex items-center gap-6">
                <button
                  onMouseEnter={() => setIsOpenStudioHovered(true)}
                  onMouseLeave={() => setIsOpenStudioHovered(false)}
                  className={`px-6 py-2.5 rounded-md font-medium text-xs transition-colors duration-200 cursor-pointer ${
                    isOpenStudioHovered ? 'bg-[#36d67e] text-[#052312]' : 'bg-[#f0f0f3] text-[#111116]'
                  }`}
                >
                  Open studio
                </button>
                <button
                  onClick={() => setView('definitions')}
                  className="text-xs font-medium text-white/90 hover:underline cursor-pointer"
                >
                  Read paper →
                </button>
              </div>
            </div>

            <footer className="w-full flex items-center justify-between text-[11px] text-white/35 pt-10">
              <span>© Facet Lab</span>
              <span>KHR_materials_dispersion</span>
            </footer>
          </main>
        </div>
      ) : (
        <div className="w-full max-w-[1400px] flex flex-col justify-center px-8 md:px-16 min-h-[500px]">
          <button
            onClick={() => setView('hero')}
            className="mb-8 self-start px-4 py-2 rounded-lg bg-[#17171b] border border-white/15 text-white hover:text-[#b9abff] text-sm transition-colors cursor-pointer"
          >
            ← Back
          </button>
          <div className="max-w-xl">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-6">
              Real-time glass, in five terms.
            </h2>
            <div className="flex flex-col gap-4 text-sm text-white/60 leading-relaxed">
              <p>
                <strong className="text-white">Iridescence</strong> — Constructive and destructive wave interference in thin boundary films, producing angle-dependent spectral shifts across the smoked surfaces.
              </p>
              <p>
                <strong className="text-white">Index of refraction</strong> — The ratio of light speed in vacuum to phase velocity in glass, governing boundary bending and Fresnel reflection intensity.
              </p>
              <p>
                <strong className="text-white">Dispersion</strong> — The wavelength dependence of refraction, splitting incident white rays into chromatic rainbow fringing at acute facets.
              </p>
              <p>
                <strong className="text-white">Transmission</strong> — The fraction of radiant flux traversing the bulk without absorption, modulated by interior volumetric attenuation.
              </p>
              <p>
                <strong className="text-white">Roughness</strong> — Microfacet distribution across the boundary, diffusing specular studio reflections into a deep smoky velvet sheen.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

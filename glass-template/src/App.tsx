import React, { useState, useEffect } from 'react';
import { FacetHero } from './components/FacetHero.tsx';
import { StaticHeroFallback } from './components/StaticHeroFallback.tsx';

export default function App() {
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setUseFallback(true);
      return;
    }

    // Check basic WebGL support
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) {
        setUseFallback(true);
      }
    } catch {
      setUseFallback(true);
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050507]">
      {useFallback ? <StaticHeroFallback /> : <FacetHero />}
    </div>
  );
}

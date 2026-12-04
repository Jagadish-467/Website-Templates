import React from 'react';

interface DefinitionsViewProps {
  opacity: number;
  onBack: () => void;
  isBackHovered: boolean;
  setIsBackHovered: (hovered: boolean) => void;
}

export const DefinitionsView: React.FC<DefinitionsViewProps> = ({
  opacity,
  onBack,
  isBackHovered,
  setIsBackHovered,
}) => {
  if (opacity <= 0.001) return null;

  return (
    <div
      className="absolute inset-0 z-30 pointer-events-auto transition-opacity duration-300 select-none"
      style={{
        opacity,
        backgroundColor: 'rgba(5, 5, 7, 0.75)',
      }}
      onClick={(e) => {
        // If clicking outside the definitions column or on the sliver area
        if (isBackHovered) {
          onBack();
        }
      }}
    >
      {/* Interactive hit zone over the "← Back" sliver location */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onBack();
        }}
        onMouseEnter={() => setIsBackHovered(true)}
        onMouseLeave={() => setIsBackHovered(false)}
        className="absolute z-40 cursor-pointer focus:outline-none transition-all duration-200"
        style={{
          left: '14.2vw',
          top: '16.5vh',
          width: '15vw',
          height: '12vh',
          background: 'transparent',
          border: 'none',
        }}
        aria-label="Back to hero"
      />

      {/* Definitions column: starts at 32.4% W and is 33.9% W wide. Title baseline sits at 35.9% H */}
      <div
        className="absolute flex flex-col select-text"
        style={{
          left: '32.4vw',
          width: '33.9vw',
          top: '31.8vh', // places title baseline precisely at ~35.9% H
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          className="text-white font-[650] tracking-[-0.022em] leading-none mb-[1.05vw]"
          style={{
            fontSize: 'max(15px, 1.36vw)',
          }}
        >
          Real-time glass, in five terms.
        </h2>

        <div
          className="flex flex-col text-[rgba(255,255,255,0.60)] leading-[1.72]"
          style={{
            gap: 'max(9px, 1.05vw)',
            fontSize: 'max(11px, 0.73vw)',
          }}
        >
          <p>
            <strong className="text-white font-medium">Iridescence</strong> — Constructive and destructive interference in thin films producing angle-dependent spectral shifts.
          </p>

          <p>
            <strong className="text-white font-medium">Index of refraction</strong> — The ratio of light speed in vacuum to phase velocity in glass, governing boundary bending and Fresnel reflection.
          </p>

          <p>
            <strong className="text-white font-medium">Dispersion</strong> — The wavelength dependence of refraction, splitting white rays into rainbow fringing at acute facets.
          </p>

          <p>
            <strong className="text-white font-medium">Transmission</strong> — The fraction of radiant flux traversing the bulk without absorption, modulated by interior volumetric attenuation.
          </p>

          <p>
            <strong className="text-white font-medium">Roughness</strong> — Microfacet distribution across the boundary, diffusing specular reflections into smoky velvet sheen.
          </p>
        </div>
      </div>
    </div>
  );
};

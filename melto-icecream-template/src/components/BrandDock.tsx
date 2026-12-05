import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, RotateCcw } from 'lucide-react';
import { BRANDS, BrandId } from '../brands';

interface BrandDockProps {
  activeBrandId: BrandId;
  onSelectBrand: (id: BrandId) => void;
  onReplayIntro: () => void;
}

export const BrandDock: React.FC<BrandDockProps> = ({
  activeBrandId,
  onSelectBrand,
  onReplayIntro,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="dock-mobile-toggle"
        aria-label={mobileOpen ? 'Close brand dock' : 'Open brand dock'}
        onClick={() => setMobileOpen((v) => !v)}
      >
        {mobileOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      <aside
        className={`brand-dock ${mobileOpen ? '' : 'mobile-collapsed'}`}
        aria-label="Product showcase switcher"
      >
        {BRANDS.map((b) => {
          const isActive = b.id === activeBrandId;
          const swatch = b.items[b.defaultIndex].color;
          return (
            <button
              key={b.id}
              type="button"
              className={`dock-item ${isActive ? 'active' : ''}`}
              aria-label={`Switch to ${b.name} — ${b.category}`}
              aria-pressed={isActive}
              onClick={() => {
                onSelectBrand(b.id);
                setMobileOpen(false);
              }}
              style={
                isActive
                  ? { backgroundColor: swatch }
                  : undefined
              }
            >
              <svg viewBox="0 0 36 36" aria-hidden="true">
                <circle
                  cx="18"
                  cy="18"
                  r="17"
                  fill={isActive ? b.ink : swatch}
                />
                <path
                  d={b.logoPath}
                  fill={isActive ? b.cream : b.ink}
                />
              </svg>
              <span className="dock-tip" role="tooltip">
                <span className="dock-tip-name">{b.name}</span>
                <span className="dock-tip-cat">{b.category}</span>
              </span>
            </button>
          );
        })}

        <div className="dock-sep" aria-hidden="true" />

        <button
          type="button"
          className="dock-replay"
          aria-label="Replay intro animation"
          onClick={() => {
            onReplayIntro();
            setMobileOpen(false);
          }}
        >
          <RotateCcw size={15} />
          <span className="dock-tip" role="tooltip">
            <span className="dock-tip-name">Replay Intro</span>
            <span className="dock-tip-cat">Video + 3D sweep</span>
          </span>
        </button>
      </aside>
    </>
  );
};

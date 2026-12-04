import React from 'react';

interface FooterProps {
  onOpenLegal: (type: 'privacy' | 'terms' | 'contact') => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLegal }) => {
  return (
    <footer className="w-full py-12 px-8 md:px-28 bg-black text-white border-t border-[hsl(var(--border))]/20">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Left: Copyright */}
        <p className="text-[hsl(var(--muted-foreground))] text-sm">
          © 2026 Mindloop. All rights reserved.
        </p>

        {/* Right: Links */}
        <div className="flex items-center gap-6 text-sm text-[hsl(var(--muted-foreground))]">
          <button
            onClick={() => onOpenLegal('privacy')}
            className="hover:text-white transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            Privacy
          </button>
          <button
            onClick={() => onOpenLegal('terms')}
            className="hover:text-white transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            Terms
          </button>
          <button
            onClick={() => onOpenLegal('contact')}
            className="hover:text-white transition-colors duration-200 cursor-pointer focus:outline-none"
          >
            Contact
          </button>
        </div>
      </div>
    </footer>
  );
};

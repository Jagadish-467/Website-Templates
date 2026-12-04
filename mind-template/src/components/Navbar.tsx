import React from 'react';
import { Instagram, Linkedin, Twitter } from 'lucide-react';

interface NavbarProps {
  onOpenWriterModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'How It Works', href: '#search-has-changed' },
    { label: 'Philosophy', href: '#mission' },
    { label: 'Use Cases', href: '#solution' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-8 md:px-28 py-4 pointer-events-none">
      <div className="w-full flex items-center justify-between pointer-events-auto">
        {/* Left: Brand Logo & Wordmark */}
        <div className="flex items-center gap-8">
          <a
            href="#home"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-md"
            aria-label="Mindloop Home"
          >
            {/* Concentric circles icon */}
            <div className="relative w-7 h-7 rounded-full border-2 border-white/60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
              <div className="w-3 h-3 rounded-full border border-white/60" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              Mindloop
            </span>
          </a>

          {/* Center-left: Nav Links */}
          <nav
            className="hidden md:flex items-center gap-3 text-sm text-[hsl(var(--muted-foreground))]"
            aria-label="Main Navigation"
          >
            {navItems.map((item, index) => (
              <React.Fragment key={item.label}>
                <a
                  href={item.href}
                  className="whitespace-nowrap hover:text-white transition-colors duration-200 py-1"
                >
                  {item.label}
                </a>
                {index < navItems.length - 1 && (
                  <span className="text-white/20 select-none text-xs" aria-hidden="true">
                    •
                  </span>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Right: 3 social icons in liquid-glass circular buttons */}
        <div className="flex items-center gap-3">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-white hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-white hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Twitter / X"
            className="liquid-glass w-10 h-10 rounded-full flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-white hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <Twitter className="w-4 h-4" />
          </a>
        </div>
      </div>
    </header>
  );
};

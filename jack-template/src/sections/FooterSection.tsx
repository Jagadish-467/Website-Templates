import React from 'react';
import { ArrowUp, Mail, Disc as Discord, Sparkles } from 'lucide-react';
import { ContactButton } from '../components/ContactButton';

interface FooterSectionProps {
  onOpenContact: () => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({ onOpenContact }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#0C0C0C] text-[#D7E2EA] border-t border-white/10 pt-20 pb-12 px-6 md:px-10 overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-col gap-16">
        {/* Top Call to Action Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <span className="text-xs uppercase tracking-widest text-[#BBCCD7]/70 font-mono block mb-2">
              Have an ambitious vision?
            </span>
            <h3 className="text-3xl sm:text-5xl font-black uppercase text-white tracking-tight">
              Let&apos;s Build Something Unforgettable
            </h3>
          </div>
          <ContactButton onClick={onOpenContact} />
        </div>

        {/* Links & Information */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 pt-8 border-t border-white/5 text-sm">
          <div>
            <div className="text-white font-medium uppercase tracking-wider text-xs mb-3">Navigation</div>
            <ul className="space-y-2 text-xs text-[#D7E2EA]/70">
              <li>
                <button
                  onClick={() => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Price & Services
                </button>
              </li>
              <li>
                <button
                  onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Projects
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenContact}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-white font-medium uppercase tracking-wider text-xs mb-3">Specializations</div>
            <ul className="space-y-2 text-xs text-[#D7E2EA]/70">
              <li>3D Modeling & Assets</li>
              <li>Photorealistic Lighting</li>
              <li>Motion Design & VFX</li>
              <li>Procedural Shading</li>
            </ul>
          </div>

          <div>
            <div className="text-white font-medium uppercase tracking-wider text-xs mb-3">Presence</div>
            <ul className="space-y-2 text-xs text-[#D7E2EA]/70">
              <li>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  X (Twitter)
                </a>
              </li>
              <li>
                <a
                  href="https://artstation.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  ArtStation
                </a>
              </li>
              <li>
                <a
                  href="https://behance.net"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Behance
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="text-white font-medium uppercase tracking-wider text-xs mb-3">Direct Contact</div>
            <p className="text-xs text-[#D7E2EA]/70 mb-2">jack@3dcreator.studio</p>
            <p className="text-xs text-[#D7E2EA]/50 font-mono">Los Angeles, CA / Remote</p>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5 text-xs text-[#D7E2EA]/50">
          <div>
            © {new Date().getFullYear()} Jack. All rights reserved. 3D Creator Portfolio.
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 hover:text-white transition-colors cursor-pointer group"
          >
            <span>Back to top</span>
            <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
              <ArrowUp className="w-3.5 h-3.5" />
            </div>
          </button>
        </div>
      </div>
    </footer>
  );
};

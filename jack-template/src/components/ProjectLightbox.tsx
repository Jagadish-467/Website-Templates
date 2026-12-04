import React, { useEffect } from 'react';
import { X, ExternalLink, Sparkles, Layers, Box } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface ProjectData {
  number: string;
  title: string;
  category: string;
  description: string;
  tools: string[];
  col1Img1: string;
  col1Img2: string;
  col2Img: string;
  liveUrl?: string;
}

interface ProjectLightboxProps {
  project: ProjectData | null;
  onClose: () => void;
}

export const ProjectLightbox: React.FC<ProjectLightboxProps> = ({ project, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          className="relative w-full max-w-5xl bg-[#111111] border border-[#D7E2EA]/20 rounded-[32px] sm:rounded-[40px] p-5 sm:p-8 text-[#D7E2EA] z-10 my-auto shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-[#BBCCD7]">
                <span className="font-mono text-white/50">{project.number}</span>
                <span>·</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white font-medium">
                  {project.category}
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-white mt-1">
                {project.title}
              </h2>
            </div>

            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-white/5 text-[#D7E2EA]/70 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Description & Tools */}
          <div className="py-5 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div className="md:col-span-2 text-[#D7E2EA]/80 font-light leading-relaxed">
              <p>{project.description}</p>
            </div>
            <div className="bg-white/5 rounded-2xl p-4 border border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-white font-medium">
                <Box className="w-3.5 h-3.5 text-[#BBCCD7]" />
                <span>Production Stack</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {project.tools.map((tool, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-mono px-2 py-1 rounded-md bg-black/40 text-[#D7E2EA]/90 border border-white/5"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Image Showcase Gallery */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-2">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="overflow-hidden rounded-3xl bg-neutral-900 border border-white/10">
                <img
                  src={project.col1Img1}
                  alt={`${project.title} detail 1`}
                  className="w-full h-56 sm:h-64 object-cover hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="overflow-hidden rounded-3xl bg-neutral-900 border border-white/10">
                <img
                  src={project.col1Img2}
                  alt={`${project.title} detail 2`}
                  className="w-full h-56 sm:h-64 object-cover hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="lg:col-span-7 overflow-hidden rounded-3xl bg-neutral-900 border border-white/10">
              <img
                src={project.col2Img}
                alt={`${project.title} hero view`}
                className="w-full h-full min-h-[300px] lg:min-h-[528px] object-cover hover:scale-105 transition-transform duration-500"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          {/* Footer action */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-white/10">
            <span className="text-xs text-[#D7E2EA]/50 font-mono">
              Designed & Rendered by Jack
            </span>
            <button
              onClick={() => {
                alert(`Viewing simulated live reel for ${project.title}`);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D7E2EA] text-[#D7E2EA] hover:bg-white hover:text-black font-medium uppercase tracking-wider text-xs transition-all duration-200 cursor-pointer"
            >
              <span>Explore Interactive 3D Case</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

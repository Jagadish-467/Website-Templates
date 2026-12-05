import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from './animations';

export const SearchChangedSection: React.FC = () => {
  const platforms = [
    {
      name: 'ChatGPT',
      icon: './icon-chatgpt.png',
      alt: 'ChatGPT icon',
      description: 'Conversational models synthesize web depth into direct answers. Your newsletter becomes the cited knowledge layer.',
    },
    {
      name: 'Perplexity',
      icon: './icon-perplexity.png',
      alt: 'Perplexity icon',
      description: 'Citing real-time authoritative sources with verifiable depth. Readers seek context beyond surface search results.',
    },
    {
      name: 'Google AI',
      icon: './icon-google.png',
      alt: 'Google AI icon',
      description: 'Generative summaries surface substantive thought leaders. Be the recognized voice powering future insights.',
    },
  ];

  return (
    <section
      id="search-has-changed"
      className="relative w-full bg-black text-white px-8 md:px-28 pt-52 md:pt-64 pb-6 md:pb-9"
    >
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <motion.h2
          {...fadeUp(0.1)}
          className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-[-2px] text-center text-white leading-[1.05] text-balance mb-6"
        >
          Search has <span className="font-serif italic font-normal">changed.</span> Have you?
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          {...fadeUp(0.25)}
          className="text-[hsl(var(--muted-foreground))] text-lg max-w-2xl mx-auto mb-24 text-center leading-relaxed text-balance"
        >
          Information discovery is no longer about blue links. Readers discover thoughts synthesized through modern intelligence.
        </motion.p>

        {/* 3 Platform Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-20">
          {platforms.map((platform, idx) => (
            <motion.div
              key={platform.name}
              {...fadeUp(0.3 + idx * 0.15)}
              className="flex flex-col items-center text-center group"
            >
              <div className="w-[200px] h-[200px] mb-6 flex items-center justify-center relative transition-transform duration-300 group-hover:scale-105">
                <img
                  src={platform.icon}
                  alt={platform.alt}
                  width={200}
                  height={200}
                  referrerPolicy="no-referrer"
                  className="w-[200px] h-[200px] object-contain rounded-3xl"
                />
              </div>
              <h3 className="font-semibold text-base text-white mb-2 tracking-tight">
                {platform.name}
              </h3>
              <p className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed max-w-xs">
                {platform.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Bottom Tagline */}
        <motion.p
          {...fadeUp(0.6)}
          className="text-[hsl(var(--muted-foreground))] text-sm text-center font-normal tracking-wide"
        >
          If you don't answer the questions, someone else will.
        </motion.p>
      </div>
    </section>
  );
};

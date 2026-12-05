import React from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from './animations';

export const SolutionSection: React.FC = () => {
  const features = [
    {
      title: 'Curated Feed',
      description: 'An algorithmic sanctuary free from sensational clickbait. Only deeply researched, thought-provoking publications reach your inbox.',
    },
    {
      title: 'Writer Tools',
      description: 'A distraction-free typography canvas, native markdown syntax, and intuitive subscriber analytics tailored for pure clarity.',
    },
    {
      title: 'Community',
      description: 'Direct discussions and reader dialogues that cultivate intellectual debate instead of superficial engagement.',
    },
    {
      title: 'Distribution',
      description: 'Seamless inbox delivery paired with automated indexing across the emerging conversational search and AI synthesis landscape.',
    },
  ];

  return (
    <section
      id="solution"
      className="relative w-full bg-black text-white px-8 md:px-28 py-32 md:py-44 border-t border-[hsl(var(--border))]/30"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        {/* Label */}
        <motion.span
          {...fadeUp(0.1)}
          className="text-xs tracking-[3px] uppercase text-[hsl(var(--muted-foreground))] mb-4 font-semibold"
        >
          SOLUTION
        </motion.span>

        {/* Heading */}
        <motion.h2
          {...fadeUp(0.2)}
          className="text-4xl md:text-6xl font-medium tracking-[-1px] text-center text-white mb-16 text-balance"
        >
          The platform for <span className="font-serif italic font-normal">meaningful</span> content
        </motion.h2>

        {/* Video: Rounded rounded-2xl, aspect-[3/1] object-cover */}
        <motion.div
          {...fadeUp(0.35)}
          className="w-full rounded-2xl overflow-hidden aspect-[3/1] mb-20 bg-neutral-900 liquid-glass border border-white/10"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_125119_8e5ae31c-0021-4396-bc08-f7aebeb877a2.mp4"
          />
        </motion.div>

        {/* 4-column feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 w-full">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.title}
              {...fadeUp(0.4 + idx * 0.1)}
              className="flex flex-col text-left"
            >
              <h3 className="font-semibold text-base text-white mb-2 tracking-tight">
                {feature.title}
              </h3>
              <p className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

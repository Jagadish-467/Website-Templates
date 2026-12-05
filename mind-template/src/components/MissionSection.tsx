import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';
import { fadeUp } from './animations';

interface WordProps {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  isHighlighted?: boolean;
}

const Word: React.FC<WordProps> = ({ children, progress, range, isHighlighted }) => {
  const opacity = useTransform(progress, range, [0.15, 1]);

  return (
    <span className="relative inline-block mr-[0.28em] whitespace-nowrap">
      <motion.span
        style={{ opacity }}
        className={
          isHighlighted
            ? 'text-[hsl(var(--foreground))] font-semibold'
            : 'text-[hsl(var(--hero-subtitle))] font-normal'
        }
      >
        {children}
      </motion.span>
    </span>
  );
};

export const MissionSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.25'],
  });

  const p1Text = "We're building a space where curiosity meets clarity — where readers find depth, writers find reach, and every newsletter becomes a conversation worth having.";
  const p1Words = p1Text.split(' ');

  const p2Text = "A platform where content, community, and insight flow together — with less noise, less friction, and more meaning for everyone involved.";
  const p2Words = p2Text.split(' ');

  const totalWords = p1Words.length + p2Words.length;

  return (
    <section
      id="mission"
      ref={containerRef}
      className="relative w-full bg-black text-white px-8 md:px-28 pt-0 pb-32 md:pb-44 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto flex flex-col items-center">
        {/* Large 800x800 looping autoplaying muted video */}
        <motion.div
          {...fadeUp(0.1)}
          className="w-full max-w-[800px] aspect-square rounded-3xl overflow-hidden mb-24 relative liquid-glass border border-white/10"
        >
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-cover"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_132944_a0d124bb-eaa1-4082-aa30-2310efb42b4b.mp4"
          />
        </motion.div>

        {/* Scroll-driven word-by-word reveal text */}
        <div className="max-w-4xl mx-auto text-center">
          {/* Paragraph 1 */}
          <p className="text-2xl md:text-4xl lg:text-5xl font-medium tracking-[-1px] leading-[1.3] text-balance">
            {p1Words.map((word, i) => {
              const cleanWord = word.replace(/[^a-zA-Z]/g, '').toLowerCase();
              const isHighlight =
                cleanWord === 'curiosity' ||
                cleanWord === 'meets' ||
                cleanWord === 'clarity';

              const start = i / totalWords;
              const end = (i + 1) / totalWords;

              return (
                <Word
                  key={`p1-${i}-${word}`}
                  progress={scrollYProgress}
                  range={[start, end]}
                  isHighlighted={isHighlight}
                >
                  {word}
                </Word>
              );
            })}
          </p>

          {/* Paragraph 2 */}
          <p className="text-xl md:text-2xl lg:text-3xl font-medium mt-10 leading-[1.4] text-balance">
            {p2Words.map((word, i) => {
              const globalIndex = p1Words.length + i;
              const start = globalIndex / totalWords;
              const end = (globalIndex + 1) / totalWords;

              return (
                <Word
                  key={`p2-${i}-${word}`}
                  progress={scrollYProgress}
                  range={[start, end]}
                  isHighlighted={false}
                >
                  {word}
                </Word>
              );
            })}
          </p>
        </div>
      </div>
    </section>
  );
};

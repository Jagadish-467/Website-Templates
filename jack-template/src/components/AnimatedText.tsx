import React, { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

interface AnimatedTextProps {
  text: string;
  className?: string;
}

interface CharSpanProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

const CharSpan: React.FC<CharSpanProps> = ({ char, progress, range }) => {
  const opacity = useTransform(progress, range, [0.2, 1]);

  return (
    <span className="relative inline-block">
      <span className="opacity-0 select-none pointer-events-none" aria-hidden="true">
        {char}
      </span>
      <motion.span style={{ opacity }} className="absolute inset-0">
        {char}
      </motion.span>
    </span>
  );
};

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className = '',
}) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.8', 'end 0.2'],
  });

  const words = text.split(' ');
  const totalChars = text.length;
  let charCounter = 0;

  return (
    <p ref={containerRef} className={className} aria-label={text}>
      {words.map((word, wordIndex) => {
        const wordChars = word.split('');
        const wordElements = (
          <span key={`w-${wordIndex}`} className="inline-block whitespace-nowrap">
            {wordChars.map((char, charIdx) => {
              const globalIndex = charCounter++;
              const start = globalIndex / totalChars;
              const end = Math.min(1, start + 1.5 / totalChars);
              return (
                <CharSpan
                  key={`c-${wordIndex}-${charIdx}`}
                  char={char}
                  progress={scrollYProgress}
                  range={[start, end]}
                />
              );
            })}
          </span>
        );

        // Account for the space between words
        if (wordIndex < words.length - 1) {
          const spaceIndex = charCounter++;
          const start = spaceIndex / totalChars;
          const end = Math.min(1, start + 1.5 / totalChars);
          return (
            <React.Fragment key={`group-${wordIndex}`}>
              {wordElements}
              <CharSpan
                key={`space-${wordIndex}`}
                char=" "
                progress={scrollYProgress}
                range={[start, end]}
              />
            </React.Fragment>
          );
        }

        return wordElements;
      })}
    </p>
  );
};

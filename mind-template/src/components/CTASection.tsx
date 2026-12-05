import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Hls from 'hls.js';
import { fadeUp } from './animations';

interface CTASectionProps {
  onSubscribeClick: () => void;
  onStartWritingClick: () => void;
}

export const CTASection: React.FC<CTASectionProps> = ({
  onSubscribeClick,
  onStartWritingClick,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const hlsUrl = 'https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8';

    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
      });
      hls.loadSource(hlsUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {
          // Autoplay was prevented or suppressed
        });
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS support for Safari iOS / macOS
      video.src = hlsUrl;
      video.addEventListener('loadedmetadata', () => {
        video.play().catch(() => {});
      });
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, []);

  return (
    <section className="relative w-full py-32 md:py-44 border-t border-[hsl(var(--border))]/30 overflow-hidden flex items-center justify-center text-center px-8 md:px-28">
      {/* Background HLS Video */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none"
      />

      {/* Overlay: absolute inset-0 bg-background/45 z-[1] */}
      <div
        className="absolute inset-0 bg-black/45 z-[1] pointer-events-none"
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
        {/* Concentric circles logo icon */}
        <motion.div
          {...fadeUp(0.1)}
          className="relative w-10 h-10 rounded-full border-2 border-white/60 flex items-center justify-center mb-6"
        >
          <div className="w-5 h-5 rounded-full border border-white/60" />
        </motion.div>

        {/* Heading: Start Your Journey (serif italic) */}
        <motion.h2
          {...fadeUp(0.25)}
          className="text-4xl md:text-6xl lg:text-7xl font-normal text-white mb-4 tracking-[-1px]"
        >
          <span className="font-serif italic">Start Your Journey</span>
        </motion.h2>

        {/* Subtitle in text-muted-foreground */}
        <motion.p
          {...fadeUp(0.4)}
          className="text-[hsl(var(--muted-foreground))] text-base md:text-lg max-w-lg mb-10 leading-relaxed text-balance"
        >
          Join thousands of thinkers, writers, and engineers experiencing the next era of thoughtful communication.
        </motion.p>

        {/* Two buttons */}
        <motion.div
          {...fadeUp(0.55)}
          className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
        >
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={onSubscribeClick}
            className="w-full sm:w-auto bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-lg px-8 py-3.5 text-sm font-medium transition-colors hover:bg-neutral-200 cursor-pointer"
          >
            Subscribe Now
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={onStartWritingClick}
            className="w-full sm:w-auto liquid-glass rounded-lg px-8 py-3.5 text-white text-sm font-medium transition-colors hover:bg-white/5 cursor-pointer"
          >
            Start Writing
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

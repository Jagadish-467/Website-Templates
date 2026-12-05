import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { fadeUp } from './animations';
import { Check } from 'lucide-react';

interface HeroSectionProps {
  onSubscribeSuccess?: (email: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSubscribeSuccess }) => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      setErrorMessage('Please enter a valid email address');
      return;
    }
    setIsSubmitted(true);
    if (onSubscribeSuccess) {
      onSubscribeSuccess(trimmed);
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-black text-center px-6 md:px-12"
    >
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none opacity-60"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260325_120549_0cd82c36-56b3-4dd9-b190-069cfc3a623f.mp4"
      />

      {/* Bottom Gradient Fade to pure black */}
      <div
        className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-[hsl(var(--background))] to-transparent pointer-events-none z-[2]"
        aria-hidden="true"
      />

      {/* Hero Content */}
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center pt-28 md:pt-32 pb-24">
        {/* Avatar Row */}
        <motion.div
          {...fadeUp(0.1)}
          className="flex items-center gap-3 mb-8"
        >
          <div className="flex -space-x-2 overflow-hidden">
            <img
              src="./avatar-1.png"
              alt="Subscriber portrait 1"
              referrerPolicy="no-referrer"
              className="inline-block w-8 h-8 rounded-full border-2 border-[hsl(var(--background))] object-cover bg-neutral-900"
            />
            <img
              src="./avatar-2.png"
              alt="Subscriber portrait 2"
              referrerPolicy="no-referrer"
              className="inline-block w-8 h-8 rounded-full border-2 border-[hsl(var(--background))] object-cover bg-neutral-900"
            />
            <img
              src="./avatar-3.png"
              alt="Subscriber portrait 3"
              referrerPolicy="no-referrer"
              className="inline-block w-8 h-8 rounded-full border-2 border-[hsl(var(--background))] object-cover bg-neutral-900"
            />
          </div>
          <span className="text-[hsl(var(--muted-foreground))] text-sm font-normal tracking-tight">
            7,000+ people already subscribed
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          {...fadeUp(0.25)}
          className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-[-2px] text-white leading-[1.05] text-balance mb-6"
        >
          Get <span className="font-serif italic font-normal text-white">Inspired</span> with Us
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          {...fadeUp(0.4)}
          className="text-lg md:text-xl text-[hsl(var(--hero-subtitle))] max-w-2xl font-normal leading-relaxed mb-10 text-balance"
        >
          Join our feed for meaningful updates, news around technology and a shared journey toward depth and direction.
        </motion.p>

        {/* Email Subscription Form */}
        <motion.div
          {...fadeUp(0.55)}
          className="w-full max-w-lg mx-auto"
        >
          {isSubmitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="liquid-glass rounded-full px-6 py-4 flex items-center justify-center gap-3 text-white border border-white/10"
            >
              <div className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
              <span className="text-sm font-medium">
                You're subscribed to Mindloop. Welcome to the journey!
              </span>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="liquid-glass rounded-full p-2 flex flex-col sm:flex-row items-center gap-2 w-full transition-all duration-300 focus-within:ring-1 focus-within:ring-white/30"
            >
              <label htmlFor="hero-email" className="sr-only">
                Email address
              </label>
              <input
                id="hero-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMessage) setErrorMessage('');
                }}
                placeholder="Enter your email address"
                required
                className="w-full bg-transparent px-5 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                className="whitespace-nowrap w-full sm:w-auto bg-[hsl(var(--foreground))] text-[hsl(var(--background))] rounded-full px-8 py-3 text-xs font-semibold tracking-wider uppercase transition-colors hover:bg-neutral-200 cursor-pointer shrink-0"
              >
                SUBSCRIBE
              </motion.button>
            </form>
          )}

          {errorMessage && (
            <p className="mt-3 text-xs text-neutral-400 text-center">
              {errorMessage}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
};

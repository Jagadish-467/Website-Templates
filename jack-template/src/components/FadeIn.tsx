import React from 'react';
import { motion } from 'framer-motion';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
  style?: React.CSSProperties;
}

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className = '',
  as = 'div',
  style,
}) => {
  // Use motion.create if available or fallback to motion[as]
  const MotionComponent = (
    typeof (motion as unknown as { create?: (tag: string) => unknown }).create === 'function'
      ? (motion as unknown as { create: (tag: string) => React.ComponentType<Record<string, unknown>> }).create(as)
      : (motion as unknown as Record<string, React.ComponentType<Record<string, unknown>>>)[as] || motion.div
  ) as React.ComponentType<Record<string, unknown>>;

  return (
    <MotionComponent
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '50px', amount: 0 }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.1, 0.25, 1],
      }}
      className={className}
      style={style}
    >
      {children}
    </MotionComponent>
  );
};

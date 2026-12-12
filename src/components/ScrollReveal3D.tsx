import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useRef, type ReactNode } from 'react';

interface ScrollReveal3DProps {
  children: ReactNode;
  className?: string;
}

export function ScrollReveal3D({ children, className = '' }: ScrollReveal3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.95', 'end 0.15'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.4,
  });

  const rotateX = useTransform(smoothProgress, [0, 0.28, 0.85, 1], [4.5, 0, 0, -2]);
  const scale = useTransform(smoothProgress, [0, 0.25, 0.88, 1], [0.97, 1, 1, 0.985]);
  const translateY = useTransform(smoothProgress, [0, 0.25, 1], [28, 0, -10]);
  const opacity = useTransform(smoothProgress, [0, 0.18, 0.92, 1], [0.55, 1, 1, 0.92]);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={containerRef} style={{ perspective: '1250px' }} className={className}>
      <motion.div
        style={{
          rotateX,
          scale,
          y: translateY,
          opacity,
          transformStyle: 'preserve-3d',
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

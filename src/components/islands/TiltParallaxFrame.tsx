import { useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

interface TiltParallaxFrameProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  parallaxOffset?: number;
  sheenRadius?: number;
}

export default function TiltParallaxFrame({
  children,
  className = '',
  maxTilt = 7,
  parallaxOffset = 26,
  sheenRadius = 320,
}: TiltParallaxFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  // Subtle vertical parallax on scroll
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const parallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [parallaxOffset, -parallaxOffset]
  );

  // Cursor-driven 3D tilt + sheen coordinates
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 22, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 22, mass: 0.6 });

  const sheenBackground = useMotionTemplate`radial-gradient(${sheenRadius}px circle at ${mouseX}% ${mouseY}%, rgba(243, 242, 239, 0.095), transparent 68%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawRotateX.set((0.5 - py) * maxTilt * 2);
    mouseX.set(px * 100);
    mouseY.set(py * 100);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={containerRef}
      style={{ y: parallaxY, perspective: 1100 }}
      initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 24 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className={`relative ${className}`}
    >
      <motion.div
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="relative will-change-transform"
      >
        {children}

        {/* Subtle cursor-tracking glass sheen */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            style={{ background: sheenBackground }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] z-20"
          />
        )}
      </motion.div>
    </motion.div>
  );
}

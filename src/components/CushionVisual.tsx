import { useRef } from 'react';
import { MotionConfig, motion, useMotionValue, useSpring } from 'motion/react';
import { ResilientImage } from './ResilientImage';

interface CushionVisualProps {
  mode: 'closed' | 'open';
  src: string;
  alt: string;
  shadeId: string;
  className?: string;
}

const SHADE_STYLES: Record<
  string,
  { filter: string; tint: string; blend: 'normal' | 'soft-light' | 'multiply' }
> = {
  '19-fair': {
    filter: 'brightness(1.2) saturate(0.72) contrast(0.95)',
    tint: 'rgba(255, 242, 236, 0.42)',
    blend: 'soft-light',
  },
  '21-nudy': {
    filter: 'none',
    tint: 'transparent',
    blend: 'normal',
  },
  '23-medium': {
    filter: 'brightness(0.84) saturate(1.18) contrast(1.05)',
    tint: 'rgba(198, 144, 96, 0.36)',
    blend: 'multiply',
  },
  '25-deep': {
    filter: 'brightness(0.68) saturate(1.24) contrast(1.1)',
    tint: 'rgba(148, 92, 52, 0.52)',
    blend: 'multiply',
  },
};

export function CushionVisual({
  mode,
  src,
  alt,
  shadeId,
  className = '',
}: CushionVisualProps) {
  const activeShade = SHADE_STYLES[shadeId] || SHADE_STYLES['21-nudy'];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 20 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(normX * -10);
    pointerY.set(normY * -10);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  if (mode === 'closed') {
    return (
      <MotionConfig reducedMotion="user">
        <div
          ref={containerRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className={`relative h-full w-full overflow-hidden ${className}`}
        >
          <motion.div
            style={{ x: smoothX, y: smoothY }}
            className="h-full w-full"
          >
            <motion.div
              animate={{
                scale: [1.06, 1.105, 1.06],
                y: [-3, 3, -3],
                rotate: [-0.9, 0.9, -0.9],
              }}
              transition={{
                duration: 6.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="h-full w-full will-change-transform"
            >
              <ResilientImage
                src={src}
                alt={alt}
                fallbackTitle="정샘물 수막새 한글날 에디션"
                className="h-full w-full object-cover"
              />
            </motion.div>
          </motion.div>

          {/* Soft radiating essence ripple around the Sumaksae compact */}
          <motion.div
            aria-hidden="true"
            animate={{
              scale: [0.92, 1.12, 0.92],
              opacity: [0.35, 0.06, 0.35],
            }}
            transition={{
              duration: 5.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute top-[46%] left-[49%] h-[68%] w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45 shadow-[0_0_28px_rgba(255,248,236,0.28)]"
          />

          {/* Subtle luminous light sweep across the ceramic relief */}
          <motion.div
            aria-hidden="true"
            animate={{
              x: ['-120%', '160%'],
              opacity: [0, 0.35, 0],
            }}
            transition={{
              duration: 4.8,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        </div>
      </MotionConfig>
    );
  }

  // Follow the exact downward curve of the white lid's bottom edge so tint never touches the lid
  const spongeClipPolygon =
    'polygon(24% 48.8%, 32% 50.3%, 41% 51.8%, 50% 52.5%, 59% 51.8%, 68% 50.3%, 76% 48.8%, 78% 87%, 22% 87%)';
  const spongeMask =
    'radial-gradient(ellipse 23.6% 19.6% at 50.5% 64.8%, black 85%, transparent 98%)';

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <ResilientImage
        src={src}
        alt={alt}
        fallbackTitle="에센셜 스킨 누더 쿠션 수막새 에디션"
        className="h-full w-full object-cover"
      />

      {activeShade.filter !== 'none' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-200"
          style={{
            clipPath: spongeClipPolygon,
            WebkitMaskImage: spongeMask,
            maskImage: spongeMask,
          }}
        >
          <img
            src={src}
            alt=""
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-all duration-200"
            style={{ filter: activeShade.filter }}
          />
          {activeShade.tint !== 'transparent' && (
            <div
              className="absolute inset-0 transition-colors duration-200"
              style={{
                backgroundColor: activeShade.tint,
                mixBlendMode: activeShade.blend,
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

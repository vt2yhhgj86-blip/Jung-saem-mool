import { MotionConfig, motion } from 'motion/react';
import { HeroSlide } from '../data/edition';

interface HeroCarouselProps {
  slides: HeroSlide[];
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const slide = slides[0];
  if (!slide) return null;

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="hero"
        aria-label="제품 화보 배너"
        className="w-full overflow-hidden border-b border-[#EAEAEA] bg-[#F5DFCA]"
      >
        <div className="w-full overflow-hidden">
          <motion.div
            animate={{ x: ['-10.71%', '0%', '-10.71%'] }}
            transition={{
              duration: 24,
              ease: 'easeInOut',
              repeat: Infinity,
            }}
            className="w-[112%] max-w-none will-change-transform"
          >
            <img
              src={slide.image}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              draggable={false}
              className="block aspect-[16/9] max-h-[640px] w-full scale-[1.22] object-cover object-[50%_52%] select-none"
            />
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}

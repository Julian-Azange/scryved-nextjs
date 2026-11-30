'use client';

import { motion } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import { DURATION, EASE_IN_OUT, EASE_OUT, VIEWPORT } from './constants';
import { useMotionProfile } from './useMotionProfile';

interface RevealImageProps {
    children: React.ReactNode;
    className?: string;
    /** Clases del contenido interno (el que escala). */
    innerClassName?: string;
    delay?: number;
    /** Dirección del barrido. */
    from?: 'bottom' | 'left';
    /** Margen extra del recorte final (en %) para no cortar sombras o elementos que sobresalen. */
    bleed?: number;
}

/**
 * Barrido con clip-path (el contenedor se destapa) + escala suave del contenido (1.12 → 1).
 * Solo anima clip-path y transform (compositor). Reduced motion: visible desde el inicio.
 */
export default function RevealImage({ children, className, innerClassName, delay = 0, from = 'bottom', bleed = 12 }: RevealImageProps) {
    const { mobile } = useMotionProfile();
    const duration = mobile ? DURATION.mobile + 0.15 : DURATION.slow;
    const b = `-${bleed}%`;
    const hiddenClip = from === 'left' ? `inset(${b} 100% ${b} ${b})` : `inset(100% ${b} ${b} ${b})`;
    const shownClip = `inset(${b} ${b} ${b} ${b})`;

    return (
        <motion.div
            data-motion
            className={className}
            initial={{ clipPath: hiddenClip }}
            whileInView={{ clipPath: shownClip }}
            viewport={VIEWPORT}
            transition={{ duration, delay, ease: EASE_IN_OUT }}
        >
            <motion.div
                data-motion
                className={cn('h-full w-full', innerClassName)}
                initial={{ scale: 1.12 }}
                whileInView={{ scale: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: duration + 0.3, delay, ease: EASE_OUT }}
            >
                {children}
            </motion.div>
        </motion.div>
    );
}

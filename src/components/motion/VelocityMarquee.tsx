'use client';

import { useRef } from 'react';
import { motion, useAnimationFrame, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import { getScrollVelocity } from './lenis';
import { useMotionProfile } from './useMotionProfile';

interface VelocityMarqueeProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    /** Velocidad base en px/s. */
    speed?: number;
}

/**
 * Marquee infinito que acelera con la velocidad del scroll de Lenis y cambia de sentido
 * al subir. Dos copias del contenido; el desplazamiento se envuelve sobre el ancho de una.
 * Solo transform (sin re-render). Reduced motion: quieto.
 */
export default function VelocityMarquee({ children, className, style, speed = 60 }: VelocityMarqueeProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const copyRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const { reduce, mobile } = useMotionProfile();
    const direction = useRef(1);
    // Suaviza la velocidad de Lenis para que el empuje no sea brusco.
    const boost = useSpring(0, { stiffness: 80, damping: 30 });

    useAnimationFrame((_, delta) => {
        if (reduce) return;
        const width = copyRef.current?.offsetWidth ?? 0;
        if (!width) return;

        const v = getScrollVelocity();
        if (v > 0.5) direction.current = 1;
        else if (v < -0.5) direction.current = -1;
        boost.set(Math.min(Math.abs(v) * 0.6, 8));

        const base = mobile ? speed * 0.7 : speed;
        const moveBy = direction.current * base * (1 + boost.get()) * (delta / 1000);
        let next = x.get() - moveBy;
        // Envolver en [-width, 0]
        if (next <= -width) next += width;
        if (next > 0) next -= width;
        x.set(next);
    });

    return (
        <div className={cn('overflow-hidden', className)} style={style}>
            <motion.div ref={trackRef} className="flex w-max" style={{ x }}>
                <div ref={copyRef} className="flex shrink-0">
                    {children}
                </div>
                <div className="flex shrink-0" aria-hidden="true">
                    {children}
                </div>
            </motion.div>
        </div>
    );
}

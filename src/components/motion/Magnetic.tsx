'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring, type HTMLMotionProps } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import { useMotionProfile } from './useMotionProfile';

interface MagneticProps extends HTMLMotionProps<'div'> {
    children: React.ReactNode;
    className?: string;
    /** Cuánto sigue al cursor (0.2–0.4). */
    strength?: number;
}

/**
 * Envoltorio "magnético": el contenido se desplaza hacia el cursor y vuelve con un resorte.
 * Motion values (sin re-render por movimiento). Solo con puntero fino y sin reduced motion.
 */
export default function Magnetic({ children, className, strength = 0.3, ...props }: MagneticProps) {
    const ref = useRef<HTMLDivElement>(null);
    const { reduce, finePointer } = useMotionProfile();
    const x = useSpring(useMotionValue(0), { stiffness: 180, damping: 15, mass: 0.2 });
    const y = useSpring(useMotionValue(0), { stiffness: 180, damping: 15, mass: 0.2 });
    const active = finePointer && !reduce;

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            onPointerMove={active ? onMove : undefined}
            onPointerLeave={active ? reset : undefined}
            style={{ x, y }}
            className={cn('relative inline-flex', className)}
            {...props}
        >
            {children}
        </motion.div>
    );
}

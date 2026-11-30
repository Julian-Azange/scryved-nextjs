'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useMotionProfile } from './useMotionProfile';

interface ParallaxProps {
    children: React.ReactNode;
    className?: string;
    /** Desplazamiento máximo en px (positivo: se queda atrás al bajar). */
    offset?: number;
}

/**
 * Desplazamiento vertical ligado al scroll (useScroll del propio elemento, solo transform).
 * Desactivado en móvil y con reduced motion: el contenido queda quieto.
 */
export default function Parallax({ children, className, offset = 40 }: ParallaxProps) {
    const ref = useRef<HTMLDivElement>(null);
    const { reduce, mobile } = useMotionProfile();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
    const active = !reduce && !mobile;

    return (
        <motion.div ref={ref} data-motion className={className} style={active ? { y } : { y: 0 }}>
            {children}
        </motion.div>
    );
}

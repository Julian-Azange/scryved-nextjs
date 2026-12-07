'use client';

import { useLayoutEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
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
 *
 * El disparo observa al contenedor PADRE: Chromium aplica el clip-path del propio elemento en
 * IntersectionObserver, y con el recorte inicial (inset 100 %) el elemento no tiene área visible.
 * Así, whileInView solo se disparaba cuando su borde inferior entraba en pantalla: las imágenes
 * altas (retratos) en la primera pantalla nunca se revelaban sin desplazarse.
 *
 * La capa interna es `relative`: al terminar la escala, framer-motion deja `transform: none` y,
 * si la capa no estuviera posicionada, dejaría de ser el bloque contenedor de los hijos absolutos
 * (next/image con `fill`). Chromium contaba ese cambio como desplazamiento (CLS) aunque no se viera.
 */
export default function RevealImage({ children, className, innerClassName, delay = 0, from = 'bottom', bleed = 12 }: RevealImageProps) {
    const { mobile } = useMotionProfile();
    const duration = mobile ? DURATION.mobile + 0.15 : DURATION.slow;
    const b = `-${bleed}%`;
    const hiddenClip = from === 'left' ? `inset(${b} 100% ${b} ${b})` : `inset(100% ${b} ${b} ${b})`;
    const shownClip = `inset(${b} ${b} ${b} ${b})`;

    const ref = useRef<HTMLDivElement>(null);
    const target = useRef<Element | null>(null);
    // Antes de los efectos de useInView: el observador recibe el padre (sin recorte).
    useLayoutEffect(() => {
        target.current = ref.current?.parentElement ?? ref.current;
    }, []);
    const inView = useInView(target, { once: VIEWPORT.once, margin: VIEWPORT.margin });

    const inner = (
        <motion.div
            data-motion
            className={cn('relative h-full w-full', innerClassName)}
            initial={{ scale: 1.12 }}
            animate={inView ? { scale: 1 } : undefined}
            transition={{ duration: duration + 0.3, delay, ease: EASE_OUT }}
        >
            {children}
        </motion.div>
    );

    return (
        <motion.div
            ref={ref}
            data-motion
            className={className}
            initial={{ clipPath: hiddenClip }}
            animate={inView ? { clipPath: shownClip } : undefined}
            transition={{ duration, delay, ease: EASE_IN_OUT }}
        >
            {inner}
        </motion.div>
    );
}

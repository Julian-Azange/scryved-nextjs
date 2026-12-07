'use client';

import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import { EASE_OUT } from './constants';
import { useMotionProfile } from './useMotionProfile';

interface CountUpProps {
    /** Valor tal como viene de las traducciones: "12", "14", "360°", "+50"... */
    value: string;
    className?: string;
    style?: React.CSSProperties;
    duration?: number;
    /** Se llama una vez cuando la cifra termina de contar (de inmediato con reduced motion
     *  o si el valor no es numérico). Las ilustraciones de Stats arrancan con esta señal. */
    onComplete?: () => void;
}

/**
 * Cuenta de 0 al número al entrar en pantalla, una vez.
 * - El HTML del servidor trae el valor final (SEO / sin JS); al montar se pone en 0 solo si aún no se ve.
 * - Reserva el ancho exacto del valor final (copia invisible + tabular-nums): sin saltos de diseño.
 * - Reduced motion o valor no numérico: muestra el valor tal cual.
 */
export default function CountUp({ value, className, style, duration = 1.6, onComplete }: CountUpProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const numRef = useRef<HTMLSpanElement>(null);
    const completeRef = useRef(onComplete);
    useEffect(() => {
        completeRef.current = onComplete;
    });
    const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
    const { reduce, mobile } = useMotionProfile();

    const match = value.match(/^(\D*)(\d+)(.*)$/);
    const prefix = match?.[1] ?? '';
    const target = match ? parseInt(match[2], 10) : NaN;
    const suffix = match?.[3] ?? '';

    // Al montar: si todavía no está en pantalla, arranca en 0.
    useEffect(() => {
        if (reduce || Number.isNaN(target) || !numRef.current) return;
        const r = numRef.current.getBoundingClientRect();
        if (r.top > window.innerHeight) numRef.current.textContent = '0';
    }, [reduce, target]);

    useEffect(() => {
        if (!inView) return;
        if (reduce || Number.isNaN(target) || !numRef.current) {
            completeRef.current?.();
            return;
        }
        const el = numRef.current;
        const controls = animate(0, target, {
            duration: mobile ? duration * 0.7 : duration,
            ease: EASE_OUT,
            onUpdate: (v) => {
                el.textContent = String(Math.round(v));
            },
            onComplete: () => completeRef.current?.(),
        });
        return () => controls.stop();
    }, [inView, reduce, mobile, target, duration]);

    if (!match) {
        return (
            <span ref={ref} className={className} style={style}>
                {value}
            </span>
        );
    }

    return (
        <span ref={ref} className={cn('tabular-nums', className)} style={style}>
            {prefix}
            {/* La copia invisible reserva el ancho exacto del valor final; el contador va en la misma
                celda de la grilla (en flujo: así lo alcanza un background-clip:text del padre). */}
            <span className="inline-grid">
                <span className="invisible col-start-1 row-start-1">{target}</span>
                <span ref={numRef} className="col-start-1 row-start-1 text-right">
                    {target}
                </span>
            </span>
            {suffix}
        </span>
    );
}

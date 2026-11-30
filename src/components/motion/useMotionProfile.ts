'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Perfil de movimiento del dispositivo, igual para todas las primitivas:
 * - reduce: prefers-reduced-motion → sin movimiento (todo visible).
 * - mobile: pantallas < 768 px → animaciones más cortas, sin parallax ni desenfoque.
 * - finePointer: ratón/trackpad → efectos que siguen al cursor (magnético).
 * En SSR y en el primer render cliente vale { mobile:false, finePointer:false } para no
 * romper la hidratación; se corrige en el efecto.
 */
export function useMotionProfile() {
    const reduce = useReducedMotion() ?? false;
    const [mobile, setMobile] = useState(false);
    const [finePointer, setFinePointer] = useState(false);

    useEffect(() => {
        const mqMobile = window.matchMedia('(max-width: 767px)');
        const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
        const update = () => {
            setMobile(mqMobile.matches);
            setFinePointer(mqFine.matches);
        };
        update();
        mqMobile.addEventListener('change', update);
        mqFine.addEventListener('change', update);
        return () => {
            mqMobile.removeEventListener('change', update);
            mqFine.removeEventListener('change', update);
        };
    }, []);

    return { reduce, mobile, finePointer };
}

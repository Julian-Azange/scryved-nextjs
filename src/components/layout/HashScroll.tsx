'use client';

import { useEffect } from 'react';
import { whenIntroDone } from '@/src/components/motion/intro';
import { isSectionId, scrollToSection } from '@/src/lib/scrollToSection';

const WAIT_FOR_ELEMENT_MS = 3000;

/**
 * Portada con #seccion en la URL (enlace directo, llegada desde otra página o atrás/adelante):
 * espera a que termine la intro del loader y desplaza con scrollToSection (Lenis + offset del
 * Navbar). El navegador ya saltó a la sección por su cuenta; esto corrige el offset y evita que
 * el salto nativo y Lenis queden desincronizados. No renderiza nada.
 */
export default function HashScroll() {
    useEffect(() => {
        let cancelIntro = () => {};
        let timer = 0;
        let raf = 0;

        const go = () => {
            cancelIntro();
            window.clearTimeout(timer);
            cancelAnimationFrame(raf);
            const id = decodeURIComponent(window.location.hash.slice(1));
            if (!isSectionId(id)) return;

            cancelIntro = whenIntroDone(() => {
                const started = performance.now();
                const attempt = () => {
                    // Dos frames: SmoothScroll (efecto del layout, se ejecuta después que este) ya creó Lenis.
                    if (scrollToSection(id, { updateHash: false })) return;
                    if (performance.now() - started < WAIT_FOR_ELEMENT_MS) timer = window.setTimeout(attempt, 100);
                };
                raf = requestAnimationFrame(() => {
                    raf = requestAnimationFrame(attempt);
                });
            });
        };

        go();
        window.addEventListener('hashchange', go);
        return () => {
            window.removeEventListener('hashchange', go);
            cancelIntro();
            window.clearTimeout(timer);
            cancelAnimationFrame(raf);
        };
    }, []);

    return null;
}

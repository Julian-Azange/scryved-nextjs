'use client';

import { useEffect, useRef, type HTMLAttributes } from 'react';

/**
 * Contenedor para animaciones CSS/SVG que:
 * - arrancan la primera vez que el bloque entra en pantalla → `data-inview="true"` (una sola vez);
 * - se pausan cuando sale → `data-visible="false"` (CSS: animation-play-state: paused);
 * - los bucles infinitos (decorativos) esperan a que el hilo principal esté libre → `data-live="true"`
 *   (requestIdleCallback): no compiten con la carga de la página.
 * - `spotlight`: un solo listener delegado que escribe --mx/--my en la tarjeta [data-spot] bajo el cursor
 *   (solo puntero fino).
 * Escribe atributos/variables en el DOM directamente (sin re-render de React).
 */
type Props = HTMLAttributes<HTMLElement> & { as?: 'div' | 'article' | 'section'; rootMargin?: string; spotlight?: boolean };

const whenIdle = (cb: () => void) => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(cb, { timeout: 2500 });
    else window.setTimeout(cb, 1200);
};

export default function AnimScope({ as = 'div', rootMargin = '0px 0px -10% 0px', spotlight = false, ...rest }: Props) {
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        let liveScheduled = false;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    el.dataset.inview = 'true';
                    if (!liveScheduled) {
                        liveScheduled = true;
                        whenIdle(() => (el.dataset.live = 'true'));
                    }
                }
                el.dataset.visible = entry.isIntersecting ? 'true' : 'false';
            },
            { rootMargin },
        );
        io.observe(el);

        let onMove: ((e: PointerEvent) => void) | null = null;
        if (spotlight && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            onMove = (e: PointerEvent) => {
                const card = (e.target as HTMLElement).closest<HTMLElement>('[data-spot]');
                if (!card) return;
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
            };
            el.addEventListener('pointermove', onMove, { passive: true });
        }
        return () => {
            io.disconnect();
            if (onMove) el.removeEventListener('pointermove', onMove);
        };
    }, [rootMargin, spotlight]);

    const Tag = as;
    return <Tag ref={ref as React.RefObject<HTMLDivElement>} data-anim-scope="" {...rest} />;
}

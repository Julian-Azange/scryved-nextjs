'use client';

import { useEffect, useRef } from 'react';

/**
 * Luz verde muy tenue que sigue al cursor con retraso suave.
 * - Un solo elemento `position: fixed`, movido solo con transform: translate3d (sin re-render de React,
 *   sin tocar background-position). El rAF interpola hacia el cursor y se detiene al alcanzarlo;
 *   se reactiva con el siguiente movimiento.
 * - z-30: por encima del contenido de las secciones (fondos sólidos), por debajo del Navbar (z-50),
 *   modales y banner (z-100) y loader (z-9999). mix-blend-mode: screen → solo aclara, nunca tapa.
 * - Solo con puntero fino (hover) y sin reduced motion. Aparece al mover el mouse y se desvanece
 *   al salir de la ventana. Independiente del CustomCursor (no lo toca ni lo oculta).
 */

const SIZE = 600;
const EASE = 0.12; // fracción de la distancia recorrida por frame
const EPSILON = 0.3; // px: por debajo se considera que llegó y se detiene el rAF

export default function CursorGlow() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (!fine.matches || reduced.matches) return;

        el.style.willChange = 'transform, opacity';
        const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        const pos = { ...target };
        let raf = 0;
        let shown = false;

        const apply = () => {
            el.style.transform = `translate3d(${pos.x - SIZE / 2}px, ${pos.y - SIZE / 2}px, 0)`;
        };

        const step = () => {
            const dx = target.x - pos.x;
            const dy = target.y - pos.y;
            if (Math.abs(dx) < EPSILON && Math.abs(dy) < EPSILON) {
                pos.x = target.x;
                pos.y = target.y;
                apply();
                raf = 0; // llegó: se detiene hasta el próximo movimiento
                return;
            }
            pos.x += dx * EASE;
            pos.y += dy * EASE;
            apply();
            raf = requestAnimationFrame(step);
        };

        const onMove = (e: PointerEvent) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            target.x = e.clientX;
            target.y = e.clientY;
            if (!shown) {
                // Primera aparición: salta al cursor (sin recorrer la pantalla) y se enciende.
                pos.x = target.x;
                pos.y = target.y;
                apply();
                el.style.opacity = '1';
                shown = true;
            }
            if (!raf) raf = requestAnimationFrame(step);
        };

        const hide = () => {
            el.style.opacity = '0';
            shown = false;
        };
        const onOut = (e: MouseEvent) => {
            if (!e.relatedTarget) hide(); // salió de la ventana
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('mouseout', onOut);
        window.addEventListener('blur', hide);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('mouseout', onOut);
            window.removeEventListener('blur', hide);
        };
    }, []);

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-30 rounded-full opacity-0 transition-opacity duration-500"
            style={{
                width: SIZE,
                height: SIZE,
                background:
                    'radial-gradient(circle at center, rgba(163,230,53,0.075) 0%, rgba(163,230,53,0.035) 30%, rgba(163,230,53,0) 68%)',
                mixBlendMode: 'screen',
                contain: 'strict',
            }}
        />
    );
}

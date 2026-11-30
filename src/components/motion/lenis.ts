'use client';

import type Lenis from 'lenis';

/**
 * Referencia compartida a la instancia de Lenis (la crea SmoothScroll).
 * Permite leer la velocidad del scroll sin contexto de React ni re-renders.
 */
let instance: Lenis | null = null;

export function setLenis(lenis: Lenis | null) {
    instance = lenis;
}

/** Velocidad actual del scroll (px por frame aprox.; 0 si Lenis no está activo). */
export function getScrollVelocity() {
    return instance?.velocity ?? 0;
}

'use client';

import { useSyncExternalStore } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Perfil de movimiento del dispositivo, igual para todas las primitivas:
 * - reduce: prefers-reduced-motion → sin movimiento (todo visible).
 * - mobile: pantallas < 768 px → animaciones más cortas, sin parallax ni desenfoque.
 * - finePointer: ratón/trackpad → efectos que siguen al cursor (magnético, inclinación).
 *
 * Un solo store compartido (useSyncExternalStore): un par de listeners para toda la página y sin
 * el render extra que causaba un setState en un efecto por cada instancia. En SSR vale
 * { mobile:false, finePointer:false } para no romper la hidratación.
 */

type Flags = { mobile: boolean; finePointer: boolean };

const SERVER: Flags = { mobile: false, finePointer: false };
let snapshot: Flags = SERVER;
let initialized = false;
const listeners = new Set<() => void>();

function read(): Flags {
    return {
        mobile: window.matchMedia('(max-width: 767px)').matches,
        finePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    };
}

function init() {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;
    snapshot = read();
    const update = () => {
        const next = read();
        if (next.mobile === snapshot.mobile && next.finePointer === snapshot.finePointer) return;
        snapshot = next;
        listeners.forEach((l) => l());
    };
    window.matchMedia('(max-width: 767px)').addEventListener('change', update);
    window.matchMedia('(hover: hover) and (pointer: fine)').addEventListener('change', update);
}

function subscribe(cb: () => void) {
    init();
    listeners.add(cb);
    return () => listeners.delete(cb);
}

const getSnapshot = () => {
    init();
    return snapshot;
};
const getServerSnapshot = () => SERVER;

export function useMotionProfile() {
    const reduce = useReducedMotion() ?? false;
    const { mobile, finePointer } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    return { reduce, mobile, finePointer };
}

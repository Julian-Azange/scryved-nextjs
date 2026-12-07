'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import { useInView } from 'framer-motion';
import { EASE_IN_OUT, EASE_OUT } from '@/src/components/motion/constants';
import { useMotionProfile } from '@/src/components/motion/useMotionProfile';

/* ─── Visibilidad de la pestaña: un solo listener para todas las escenas ─── */
const tabListeners = new Set<() => void>();
let tabListening = false;

function subscribeTab(cb: () => void) {
    if (!tabListening) {
        tabListening = true;
        document.addEventListener('visibilitychange', () => tabListeners.forEach((l) => l()));
    }
    tabListeners.add(cb);
    return () => tabListeners.delete(cb);
}

export function useTabVisible() {
    return useSyncExternalStore(
        subscribeTab,
        () => document.visibilityState === 'visible',
        () => true,
    );
}

const bezier = (c: readonly number[]) => `cubic-bezier(${c.join(', ')})`;

/** Curvas del sitio (motion/constants.ts) como variables CSS para los keyframes de las escenas. */
export const SCENE_EASE_VARS = {
    '--scene-ease-out': bezier(EASE_OUT),
    '--scene-ease-in-out': bezier(EASE_IN_OUT),
} as CSSProperties;

interface PlaybackOptions {
    /** Margen de useInView: la escena arranca un poco antes de entrar en pantalla. */
    margin?: string;
    /** Velocidad al pasar el cursor (solo puntero fino) por el ancestro `[data-scene-hover]`. */
    hoverRate?: number;
    /** Si es false, la escena no corre aunque esté en pantalla (p. ej. espera a CountUp). */
    enabled?: boolean;
}

/**
 * Reproducción de una escena: corre solo en pantalla, con la pestaña visible, sin reduced motion
 * y con `enabled`. Devuelve `rootProps` para la raíz (`ref` + `data-running`, que base.module.css
 * usa para pausar) y `setRate` para cambiar la velocidad sin saltos (Web Animations
 * `updatePlaybackRate` conserva la posición de cada animación).
 */
export function usePlayback<T extends HTMLElement = HTMLDivElement>({ margin = '120px 0px 120px 0px', hoverRate, enabled = true }: PlaybackOptions = {}) {
    const ref = useRef<T>(null);
    const inView = useInView(ref, { margin: margin as `${number}px` });
    const tabVisible = useTabVisible();
    const { reduce, finePointer } = useMotionProfile();
    const running = inView && tabVisible && !reduce && enabled;

    const setRate = useCallback((rate: number) => {
        ref.current?.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(rate));
    }, []);

    useEffect(() => {
        if (!hoverRate || !finePointer || reduce) return;
        const target = ref.current?.closest('[data-scene-hover]');
        if (!target) return;
        const enter = () => setRate(hoverRate);
        const leave = () => setRate(1);
        target.addEventListener('pointerenter', enter);
        target.addEventListener('pointerleave', leave);
        return () => {
            target.removeEventListener('pointerenter', enter);
            target.removeEventListener('pointerleave', leave);
        };
    }, [hoverRate, finePointer, reduce, setRate]);

    return { ref, running, reduce, inView, setRate, rootProps: { ref, 'data-running': running } };
}

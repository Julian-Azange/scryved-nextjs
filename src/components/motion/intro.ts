'use client';

import { useSyncExternalStore } from 'react';

/**
 * Señal "la intro terminó": el Preloader la emite cuando empieza a revelar la página
 * (o de inmediato si se omite). Si nadie la emite (p. ej. error de JS), se da por terminada
 * tras FALLBACK_MS, que debe ser mayor que la duración máxima del loader.
 *
 * La entrada del Hero es CSS (para que el titular se pinte desde el primer fotograma y no
 * retrase el LCP): se activa inyectando HERO_ENTRANCE_CSS. En visitas repetidas lo hace el
 * script inline del Preloader antes del primer pintado; en la primera, markIntroDone().
 */

const EVENT = 'scryved:intro-done';
export const FALLBACK_MS = 6500;
export const HERO_ENTRANCE_ID = 'scry-hero-entrance';

const WORD_DELAYS = Array.from({ length: 8 }, (_, i) => `[data-hero-word="${i}"]{animation-delay:${120 + i * 70}ms}`).join('');
const ITEM_DELAYS = Array.from({ length: 10 }, (_, i) => `[data-hero-item="${i}"]{animation-delay:${250 + i * 110}ms}`).join('');

/** Reglas que arrancan la entrada del Hero (keyframes en globals.css). Sin efecto con reduced motion. */
export const HERO_ENTRANCE_CSS =
    '@media (prefers-reduced-motion: no-preference){' +
    '[data-hero-word]{animation:hero-word-in 1s cubic-bezier(0.16,1,0.3,1) both}' +
    '[data-hero-item]{animation:hero-item-in .9s cubic-bezier(0.16,1,0.3,1) both}' +
    WORD_DELAYS +
    ITEM_DELAYS +
    '}';

declare global {
    interface Window {
        __scryvedIntroDone?: boolean;
    }
}

export function enableHeroEntrance() {
    if (document.getElementById(HERO_ENTRANCE_ID)) return;
    const style = document.createElement('style');
    style.id = HERO_ENTRANCE_ID;
    style.textContent = HERO_ENTRANCE_CSS;
    document.head.appendChild(style);
}

export function markIntroDone() {
    if (typeof window === 'undefined' || window.__scryvedIntroDone) return;
    window.__scryvedIntroDone = true;
    enableHeroEntrance();
    window.dispatchEvent(new Event(EVENT));
}

/** Ejecuta `cb` cuando termina la intro (de inmediato si ya terminó). Devuelve la limpieza. */
export function whenIntroDone(cb: () => void) {
    if (window.__scryvedIntroDone) {
        cb();
        return () => {};
    }
    const run = () => {
        cleanup();
        cb();
    };
    const fallback = window.setTimeout(markIntroDone, FALLBACK_MS);
    const cleanup = () => {
        window.removeEventListener(EVENT, run);
        window.clearTimeout(fallback);
    };
    window.addEventListener(EVENT, run);
    return cleanup;
}

function subscribe(onChange: () => void) {
    window.addEventListener(EVENT, onChange);
    const fallback = window.setTimeout(markIntroDone, FALLBACK_MS);
    return () => {
        window.removeEventListener(EVENT, onChange);
        window.clearTimeout(fallback);
    };
}

const getSnapshot = () => !!window.__scryvedIntroDone;
const getServerSnapshot = () => false;

export function useIntroDone() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

'use client';

import type { MouseEvent } from 'react';
import { getLenis } from '@/src/components/motion/lenis';

/**
 * Navegación por anclas de la portada: una sola utilidad para todos los enlaces internos.
 *
 * - Con Lenis activo usa `lenis.scrollTo` (si se usara scrollIntoView o el salto nativo,
 *   Lenis y el navegador compiten y el scroll termina corrido).
 * - Con reduced motion Lenis está apagado → `window.scrollTo` nativo, sin animación.
 * - Descuenta la altura del Navbar fijo para que no tape el inicio de la sección.
 * - Al terminar comprueba la posición y corrige si el layout se movió durante el
 *   recorrido (imágenes o secciones que terminan de montar).
 */

/** Secciones de la portada a las que se puede llegar por ancla. */
export const SECTION_IDS = ['home', 'services', 'portfolio', 'pricing', 'maintenance', 'contact'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export function isSectionId(id: string): id is SectionId {
    return (SECTION_IDS as readonly string[]).includes(id);
}

/** "/#pricing", "#pricing" o "/en#pricing" → "pricing" (o null si no es una sección). */
export function sectionIdFromHref(href: string): SectionId | null {
    const i = href.indexOf('#');
    if (i < 0) return null;
    const id = decodeURIComponent(href.slice(i + 1));
    return isSectionId(id) ? id : null;
}

function navbarOffset() {
    const nav = document.querySelector('nav');
    return nav ? nav.getBoundingClientRect().height : 0;
}

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Posición de scroll en la que la sección queda justo debajo del Navbar. */
function targetY(el: HTMLElement) {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const y = el.getBoundingClientRect().top + window.scrollY - navbarOffset();
    return Math.round(Math.min(maxScroll, Math.max(0, y)));
}

function setHash(id: string) {
    const url = `${window.location.pathname}${window.location.search}#${id}`;
    if (window.location.hash === `#${id}`) return;
    // Next.js integra pushState con su router: cambia la URL sin recargar ni volver a renderizar.
    window.history.pushState(window.history.state, '', url);
}

type Options = {
    /** Escribe #id en la URL (por defecto sí). */
    updateHash?: boolean;
    /** Salta sin animación. */
    immediate?: boolean;
};

const MAX_CORRECTIONS = 2;

function run(el: HTMLElement, immediate: boolean, attempt: number) {
    const lenis = getLenis();
    const verify = () => {
        if (attempt >= MAX_CORRECTIONS) return;
        if (Math.abs(window.scrollY - targetY(el)) > 3) run(el, true, attempt + 1);
    };

    if (lenis) {
        // force: funciona aunque Lenis esté en pausa; offset negativo = altura del Navbar.
        lenis.scrollTo(el, { offset: -navbarOffset(), immediate, force: true, onComplete: verify });
        return;
    }

    const instant = immediate || prefersReducedMotion();
    window.scrollTo({ top: targetY(el), behavior: instant ? 'auto' : 'smooth' });
    if (instant) {
        requestAnimationFrame(verify);
    } else {
        let done = false;
        const finish = () => {
            if (done) return;
            done = true;
            window.removeEventListener('scrollend', finish);
            verify();
        };
        window.addEventListener('scrollend', finish, { once: true });
        window.setTimeout(finish, 1500); // navegadores sin `scrollend`
    }
}

/** Desplaza hasta la sección. Devuelve false si la sección no está en la página actual. */
export function scrollToSection(id: string, { updateHash = true, immediate = false }: Options = {}) {
    const el = document.getElementById(id);
    if (!el) return false;
    run(el, immediate, 0);
    if (updateHash) setHash(id);
    return true;
}

/**
 * onClick para anclas dentro de la misma página (`<a href="#portfolio">`).
 * Si la sección no existe, deja que el navegador siga el enlace.
 */
export function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!document.getElementById(id)) return;
    event.preventDefault();
    scrollToSection(id);
}

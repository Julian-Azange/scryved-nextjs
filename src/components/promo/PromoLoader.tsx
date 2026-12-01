'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { usePathname } from '@/src/i18n/routing';
import { promoVigente } from '@/src/data/promos';
import type { AntojoPromoProps, PromoCloseReason } from './AntojoPromo';

/**
 * Cargador del modal de Antojo (va en el layout; pesa muy poco).
 * - No hace nada si la promo no está vigente (src/data/promos.ts) o la ruta está excluida
 *   (legales, /gracias, 404). El contacto de la portada es una sección: mientras está en pantalla no se muestra.
 * - Una vez por sesión; si lo cierran no vuelve en 7 días y si hacen clic en "Conocer Antojo", en 30.
 *   Todo en storage con try/catch: si falla, se comporta como sesión nueva sin romper nada.
 * - El componente del modal se importa en requestIdleCallback (con fallback), programado 6 s después de
 *   `load`: cero impacto en LCP/CLS y sin competir con la carga.
 * - Aparece con lo primero de: 12 s en la página, 45 % de scroll o intención de salida (escritorio).
 */

const SESSION_KEY = 'scryved:promo:antojo:session';
const STORE_KEY = 'scryved:promo:antojo';
const DAY = 864e5;
const SNOOZE: Record<PromoCloseReason, number> = { close: 7 * DAY, whatsapp: 7 * DAY, cta: 30 * DAY };
const EXCLUDED = ['/privacy', '/terms', '/gracias'];

function allowedByStorage() {
    try {
        if (sessionStorage.getItem(SESSION_KEY)) return false;
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) {
            const { until } = JSON.parse(raw) as { until?: number };
            if (until && Date.now() < until) return false;
        }
    } catch {
        /* storage no disponible: sesión nueva */
    }
    return true;
}

function remember(reason: PromoCloseReason) {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify({ until: Date.now() + SNOOZE[reason], reason }));
    } catch {
        /* sin storage: no pasa nada */
    }
}

/** No interrumpir: loader visible, otro diálogo abierto, sección de contacto en pantalla o pestaña oculta. */
function blocked() {
    if (document.hidden) return true;
    const pre = document.querySelector<HTMLElement>('.scry-preloader');
    if (pre && getComputedStyle(pre).display !== 'none' && getComputedStyle(pre).visibility !== 'hidden') return true;
    if (document.querySelector('[role="dialog"][aria-modal="true"]')) return true;
    const contact = document.getElementById('contact');
    if (contact) {
        const r = contact.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return true;
    }
    return false;
}

export default function PromoLoader() {
    const pathname = usePathname();
    const [Modal, setModal] = useState<ComponentType<AntojoPromoProps> | null>(null);
    const [open, setOpen] = useState(false);
    const loading = useRef<Promise<void> | null>(null);

    useEffect(() => {
        if (!promoVigente('antojo')) return;
        if (EXCLUDED.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return;
        if (document.querySelector('[data-page="404"]')) return;
        if (!allowedByStorage()) return;

        let done = false;
        const load = () => {
            loading.current ??= import('./AntojoPromo').then((m) => setModal(() => m.default));
            return loading.current;
        };

        // 1) Importación diferida: requestIdleCallback programado 6 s después de `load`, lejos de la carga
        //    crítica (el modal no puede salir antes de 12 s por tiempo; si el scroll lo pide antes, se importa ahí).
        const hasIdle = typeof window.requestIdleCallback === 'function';
        let idleId = 0;
        const scheduleIdle = () => {
            delayId = window.setTimeout(() => {
                idleId = hasIdle ? window.requestIdleCallback(() => void load(), { timeout: 4000 }) : window.setTimeout(() => void load(), 0);
            }, 6000);
        };
        let delayId = 0;
        if (document.readyState === 'complete') scheduleIdle();
        else window.addEventListener('load', scheduleIdle, { once: true });

        // 2) Disparadores: lo primero que ocurra
        let retry = 0;
        const show = () => {
            if (done) return;
            if (blocked() || !allowedByStorage()) {
                window.clearTimeout(retry);
                retry = window.setTimeout(show, 4000);
                return;
            }
            done = true;
            cleanup();
            try {
                sessionStorage.setItem(SESSION_KEY, '1');
            } catch {
                /* sin storage */
            }
            void load().then(() => setOpen(true));
        };

        const timer = window.setTimeout(show, 12000);

        let ticking = false;
        const onScroll = () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                ticking = false;
                const max = document.documentElement.scrollHeight - window.innerHeight;
                if (max > 0 && window.scrollY / max >= 0.45) show();
            });
        };
        window.addEventListener('scroll', onScroll, { passive: true });

        const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        const onOut = (e: MouseEvent) => {
            if (!e.relatedTarget && e.clientY <= 0) show();
        };
        if (fine) document.addEventListener('mouseout', onOut);

        function cleanup() {
            window.clearTimeout(timer);
            window.removeEventListener('scroll', onScroll);
            document.removeEventListener('mouseout', onOut);
        }

        return () => {
            done = true;
            cleanup();
            window.clearTimeout(retry);
            window.removeEventListener('load', scheduleIdle);
            window.clearTimeout(delayId);
            if (hasIdle && idleId) window.cancelIdleCallback(idleId);
            else window.clearTimeout(idleId);
        };
    }, [pathname]);

    if (!Modal || !open) return null;
    return (
        <Modal
            onClose={(reason) => {
                remember(reason);
                setOpen(false);
            }}
        />
    );
}

'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getSeason, type Season } from '@/src/lib/season';
import { whenIntroDone } from '@/src/components/motion/intro';
import LoaderGreeting, { preloaderStage } from './LoaderGreeting';
import { BASE_CSS } from './styles';
import { loadSeasonFont } from './font';
import type { DecorProps } from './Decor';

export type SeasonRootProps = { now: Date; t0: number };

type Messages = { Season: Record<string, unknown> };

/**
 * Raíz de la temporada (chunk diferido, solo entre el 1 de diciembre y el 10 de enero).
 * - Textos: messages/{es,en}.json → `Season`. El layout no los pasa al proveedor global (así el HTML
 *   fuera de temporada no cambia): se descargan aquí, junto con este chunk.
 * - Saludo del loader: solo si el Preloader está en pantalla (primera visita de la sesión).
 * - Decoración (decor): se descarga cuando termina la intro y el navegador está libre.
 * - Pausa: con la pestaña oculta, `html[data-ssn-hidden]` congela todas las animaciones de temporada.
 */
export default function SeasonRoot({ now, t0 }: SeasonRootProps) {
    const [season] = useState<Season>(() => getSeason(now));
    const [locale] = useState(() => (document.documentElement.lang === 'en' ? 'en' : 'es'));
    const [messages, setMessages] = useState<Messages | null>(null);
    const [stage, setStage] = useState<HTMLElement | null>(null);
    const [Decor, setDecor] = useState<ComponentType<DecorProps> | null>(null);

    // Textos (un chunk por idioma).
    useEffect(() => {
        if (!season.decor && !season.loaderMessage) return;
        let alive = true;
        import(`../../../messages/${locale}.json`).then((m) => {
            if (alive) setMessages({ Season: (m.default ?? m).Season });
        });
        return () => {
            alive = false;
        };
    }, [season, locale]);

    // Fuente del saludo y del globito de la galleta: cuanto antes, en paralelo con los textos.
    useEffect(() => {
        if (season.decor || season.loaderMessage) void loadSeasonFont();
    }, [season]);

    // Saludo: el escenario del Preloader, mientras la intro no haya terminado.
    useEffect(() => {
        if (!season.loaderMessage) return;
        const el = preloaderStage();
        if (!el) return;
        setStage(el);
        // La cortina tarda 0,9 s en salir: después se desmonta el saludo.
        let timer = 0;
        const stop = whenIntroDone(() => {
            timer = window.setTimeout(() => setStage(null), 1200);
        });
        return () => {
            stop();
            window.clearTimeout(timer);
        };
    }, [season]);

    // Decoración: después de la intro y en un momento libre.
    useEffect(() => {
        if (!season.decor) return;
        let alive = true;
        let idle = 0;
        const stop = whenIntroDone(() => {
            const load = () => import('./Decor').then((m) => alive && setDecor(() => m.default));
            idle = typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(load, { timeout: 2500 }) : window.setTimeout(load, 800);
        });
        return () => {
            alive = false;
            stop();
            if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
            else window.clearTimeout(idle);
        };
    }, [season]);

    // Pestaña oculta → todo en pausa.
    useEffect(() => {
        const html = document.documentElement;
        const sync = () => html.toggleAttribute('data-ssn-hidden', document.hidden);
        sync();
        document.addEventListener('visibilitychange', sync);
        return () => {
            document.removeEventListener('visibilitychange', sync);
            html.removeAttribute('data-ssn-hidden');
        };
    }, []);

    if (!messages) return null;

    return (
        <NextIntlClientProvider locale={locale} messages={messages}>
            <style href="ssn-base" precedence="default">
                {BASE_CSS}
            </style>
            {stage && season.loaderMessage && <LoaderGreeting stage={stage} message={season.loaderMessage} t0={t0} />}
            {Decor && <Decor season={season} />}
        </NextIntlClientProvider>
    );
}

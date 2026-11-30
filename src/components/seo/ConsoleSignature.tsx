'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { SITE, whatsappLink } from '@/src/lib/site';

/**
 * Firma en la consola del navegador (sin interfaz visible).
 * - En desarrollo y en producción, una vez por carga (bandera en window: sobrevive a StrictMode y a cambios de ruta).
 * - Se imprime ~800 ms después de montar, para quedar debajo de los mensajes de arranque.
 * - No usa console.clear() ni intenta detectar si el inspector está abierto.
 * - Expone window.scryved() con un mensaje extra.
 */

declare global {
    interface Window {
        __scryvedSigned?: boolean;
        scryved?: () => string;
    }
}

const DELAY_MS = 800;

const LOGO_RAW = String.raw`
 ███████╗ ██████╗██████╗ ██╗   ██╗██╗   ██╗███████╗██████╗
 ██╔════╝██╔════╝██╔══██╗╚██╗ ██╔╝██║   ██║██╔════╝██╔══██╗
 ███████╗██║     ██████╔╝ ╚████╔╝ ██║   ██║█████╗  ██║  ██║
 ╚════██║██║     ██╔══██╗  ╚██╔╝  ╚██╗ ██╔╝██╔══╝  ██║  ██║
 ███████║╚██████╗██║  ██║   ██║    ╚████╔╝ ███████╗██████╔╝
 ╚══════╝ ╚═════╝╚═╝  ╚═╝   ╚═╝     ╚═══╝  ╚══════╝╚═════╝ `;

// En DevTools cada %c es un span en línea: el padding vertical se repetiría en cada línea y su
// fondo taparía a las vecinas. Por eso: padding solo horizontal, líneas en blanco arriba/abajo y
// todas las líneas del mismo ancho para que el fondo sea un rectángulo.
const LOGO = (() => {
    const lines = LOGO_RAW.split('\n').filter(Boolean);
    const width = Math.max(...lines.map((l) => l.length)) + 1;
    return ['', ...lines, ''].map((l) => l.padEnd(width, ' ')).join('\n');
})();

const STACK: [name: string, es: string, en: string][] = [
    ['Next.js 16', 'App Router · SSR', 'App Router · SSR'],
    ['React 19', 'interfaz', 'UI'],
    ['TypeScript', 'tipado', 'types'],
    ['Tailwind CSS 3', 'estilos', 'styles'],
    ['Framer Motion', 'animaciones', 'animation'],
    ['Lenis', 'scroll suave', 'smooth scroll'],
    ['next-intl', 'es / en', 'es / en'],
    ['MapLibre GL', 'mapa de contacto', 'contact map'],
];

const COPY = {
    es: {
        tagline: 'SOFTWARE STUDIO',
        made: `Hecho en ${SITE.city}, ${SITE.region} 🇨🇴`,
        talk: 'Hablemos:',
        stack: '⚙ Stack de este sitio',
        stopTitle: '¡Alto!',
        stopBody:
            'Esta es una función del navegador pensada para desarrolladores. Si alguien te pidió copiar y pegar algo aquí, es una estafa: ese código puede darle acceso a tu información o a tus cuentas. No pegues nada que no entiendas.',
        hint: '¿Curioso? Escribe scryved() y presiona Enter.',
        extraTitle: '¿Te gusta cómo está hecho?',
        extraBody: 'Construimos sitios y software a medida con este mismo cuidado.',
        challenge: 'Reto: en escritorio, baja hasta el final y pasa el cursor sobre las letras gigantes del footer.',
        returned: '¡Gracias por curiosear! — Scryved',
        waIntro: '¡Hola Scryved! Vi su consola 👀',
    },
    en: {
        tagline: 'SOFTWARE STUDIO',
        made: `Made in ${SITE.city}, ${SITE.region} 🇨🇴`,
        talk: "Let's talk:",
        stack: '⚙ This site’s stack',
        stopTitle: 'Stop!',
        stopBody:
            'This is a browser feature intended for developers. If someone told you to copy and paste something here, it is a scam: that code can give them access to your information or your accounts. Do not paste anything you do not understand.',
        hint: 'Curious? Type scryved() and press Enter.',
        extraTitle: 'Like how this was built?',
        extraBody: 'We build websites and custom software with this same care.',
        challenge: 'Challenge: on desktop, scroll to the very bottom and hover over the giant footer letters.',
        returned: 'Thanks for poking around! — Scryved',
        waIntro: 'Hi Scryved! I saw your console 👀',
    },
} as const;

const FONT = 'font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;';
const S = {
    logo: `${FONT}color:#a3e635;background:#050505;font-size:10px;line-height:1.15;padding:0 18px;text-shadow:0 0 6px rgba(163,230,53,.75),0 0 14px rgba(163,230,53,.35);`,
    band: `${FONT}color:#050505;background:linear-gradient(90deg,#b9f25c,#a3e635 45%,#5f9a17);font-size:11px;font-weight:800;letter-spacing:.3em;padding:4px 18px;border-radius:4px;`,
    text: `${FONT}color:#d4d4d4;font-size:12px;`,
    dim: `${FONT}color:#737373;font-size:12px;`,
    link: `${FONT}color:#a3e635;font-size:12px;font-weight:700;text-decoration:underline;`,
    stopTitle: 'color:#ef4444;font-size:30px;font-weight:900;text-shadow:0 0 10px rgba(239,68,68,.45);',
    stopBody: 'color:#fca5a5;font-size:13px;line-height:1.5;',
    hint: `${FONT}color:#a3e635;font-size:11px;font-style:italic;`,
    pill: `${FONT}color:#050505;background:#a3e635;font-size:12px;font-weight:800;padding:4px 10px;border-radius:6px;`,
    stackName: `${FONT}color:#a3e635;font-weight:700;`,
    stackRole: `${FONT}color:#737373;`,
};

export default function ConsoleSignature() {
    const locale = useLocale();

    useEffect(() => {
        const t = locale === 'en' ? COPY.en : COPY.es;
        const wa = whatsappLink(t.waIntro);

        // Se actualiza con el idioma aunque la firma ya se haya impreso.
        window.scryved = () => {
            console.log(
                `%c ${t.extraTitle} %c\n\n%c${t.extraBody}\n%c${wa}\n\n%c${t.challenge}`,
                S.pill, '', S.text, S.link, S.hint,
            );
            return t.returned;
        };

        if (window.__scryvedSigned) return;
        const timer = window.setTimeout(() => {
            if (window.__scryvedSigned) return;
            window.__scryvedSigned = true;

            // Logo con brillo + franja con degradado, en un solo mensaje.
            console.log(`%c${LOGO}%c\n%c ${t.tagline} · ${SITE.city.toUpperCase()}, ${SITE.region.toUpperCase()} `, S.logo, '', S.band);
            console.log(`%c${t.made}   %c${t.talk} %c${wa}`, S.text, S.dim, S.link);

            console.groupCollapsed(`%c${t.stack}`, S.stackName);
            STACK.forEach(([name, es, en]) =>
                console.log(`%c${name.padEnd(16, ' ')}%c${locale === 'en' ? en : es}`, S.stackName, S.stackRole),
            );
            console.groupEnd();

            console.log(`%c${t.stopTitle}\n%c${t.stopBody}`, S.stopTitle, S.stopBody);
            console.log(`%c${t.hint}`, S.hint);
        }, DELAY_MS);

        return () => window.clearTimeout(timer);
    }, [locale]);

    return null;
}

'use client';

import { Fragment, useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';
import AnimScope from '@/src/components/motion/AnimScope';

/**
 * Misión y visión sin tarjetas (estilo editorial):
 * - Columna izquierda (sticky en escritorio): número grande verde ("01"/"02") + etiqueta mono.
 * - Titular grande que se enciende PALABRA POR PALABRA con el scroll (gris → blanco); la última palabra
 *   ("avanzar." / "claridad.") termina en verde.
 * - Descripción completa en gris pequeño que aparece con fade; ilustración de líneas finas que se dibuja
 *   una sola vez al entrar (misión: línea que avanza hacia una flecha con un origen que late; visión:
 *   horizonte con un sol de contorno que sale y líneas de perspectiva).
 * - Separador fino con un punto verde que se desplaza según el scroll.
 * Rendimiento: UN listener de scroll pasivo + requestAnimationFrame que escribe atributos/transform en el
 * DOM (sin re-render, sin animar layout). Reduced motion: todo encendido y estático (CSS, bloque .mv2).
 */

function Headline({ text, id }: { text: string; id: string }) {
    const words = text.split(' ');
    return (
        <h2 id={id} data-mv-headline className="text-[clamp(2rem,5.4vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.035em]">
            {words.map((w, i) => (
                <Fragment key={i}>
                    <span className="mv2-word" data-key={i === words.length - 1 ? '' : undefined}>
                        {w}
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </Fragment>
            ))}
        </h2>
    );
}

/** Misión: línea que avanza y termina en flecha; punto de origen que late. */
function MissionLine() {
    return (
        <svg viewBox="0 0 320 120" className="h-auto w-full max-w-[320px]" aria-hidden="true">
            <circle cx="18" cy="72" r="10" className="mv2-pulse" fill="none" stroke="#a3e635" strokeWidth="1" />
            <circle cx="18" cy="72" r="3.5" fill="#a3e635" />
            <path d="M18 72 C 80 72, 96 30, 156 38 S 236 82, 292 56" fill="none" stroke="#a3e635" strokeWidth="1.25" strokeLinecap="round" pathLength={1} className="mv2-draw" />
            <path d="M279 50 L293 56 L283 67" fill="none" stroke="#a3e635" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="mv2-draw mv2-draw--late" />
        </svg>
    );
}

/** Visión: horizonte, sol de contorno que sale y líneas de perspectiva tenues. */
function HorizonLine() {
    return (
        <svg viewBox="0 0 320 120" className="h-auto w-full max-w-[320px]" aria-hidden="true">
            <defs>
                <clipPath id="mv2-sky">
                    <rect x="0" y="0" width="320" height="80" />
                </clipPath>
            </defs>
            <g stroke="rgba(163,230,53,0.28)" strokeWidth="1" fill="none">
                {[-150, -90, -40, 0, 40, 90, 150].map((d) => (
                    <line key={d} x1={160 + d * 0.15} y1="80" x2={160 + d * 1.1} y2="120" pathLength={1} className="mv2-draw mv2-draw--late" />
                ))}
            </g>
            <g clipPath="url(#mv2-sky)">
                <circle cx="160" cy="80" r="30" fill="none" stroke="#a3e635" strokeWidth="1.25" className="mv2-sun" />
            </g>
            <line x1="8" y1="80" x2="312" y2="80" stroke="#a3e635" strokeWidth="1.25" strokeLinecap="round" pathLength={1} className="mv2-draw" />
        </svg>
    );
}

function Row({
    n,
    label,
    headline,
    body,
    art,
    hid,
}: {
    n: string;
    label: string;
    headline: string;
    body: string;
    art: React.ReactNode;
    hid: string;
}) {
    return (
        <AnimScope as="article" aria-labelledby={hid} className="mv2 grid gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Número + etiqueta: en línea en móvil, columna sticky en escritorio */}
            <div className="lg:col-span-3">
                <div className="flex items-baseline gap-4 lg:sticky lg:top-28 lg:block">
                    <p aria-hidden="true" className="text-lime-gradient text-[clamp(2.75rem,6vw,6rem)] font-bold leading-none tracking-tighter">
                        {n}
                    </p>
                    <p className="mt-0 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60 lg:mt-4">{label}</p>
                </div>
            </div>
            <div className="lg:col-span-9">
                <Headline text={headline} id={hid} />
                <div className="mt-8 grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,320px)] md:gap-12">
                    <p className="mv2-fade max-w-xl text-[15px] leading-relaxed text-white/60 md:text-base">{body}</p>
                    <div className="mv2-art">{art}</div>
                </div>
            </div>
        </AnimScope>
    );
}

export default function MissionVision() {
    const t = useTranslations('About');
    const rootRef = useRef<HTMLElement>(null);
    const dotRef = useRef<HTMLSpanElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // CSS lo deja todo encendido

        const headlines = Array.from(root.querySelectorAll<HTMLElement>('[data-mv-headline]')).map((h) => ({
            el: h,
            words: Array.from(h.querySelectorAll<HTMLElement>('.mv2-word')),
            lit: -1,
        }));
        let trackWidth = trackRef.current?.offsetWidth ?? 0;
        let raf = 0;

        const update = () => {
            raf = 0;
            const vh = window.innerHeight;
            for (const h of headlines) {
                const r = h.el.getBoundingClientRect();
                // Se enciende entre que el titular entra al 85 % de la pantalla y llega al 40 %
                const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.45 + r.height * 0.5)));
                const lit = Math.round(p * h.words.length);
                if (lit !== h.lit) {
                    h.words.forEach((w, i) => (i < lit ? w.setAttribute('data-on', '') : w.removeAttribute('data-on')));
                    h.lit = lit;
                }
            }
            // Punto del separador: progreso de toda la sección
            const s = root.getBoundingClientRect();
            const sp = Math.min(1, Math.max(0, (vh * 0.8 - s.top) / (s.height + vh * 0.2)));
            if (dotRef.current) dotRef.current.style.transform = `translate3d(${(sp * Math.max(0, trackWidth - 10)).toFixed(1)}px,0,0)`;
        };
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update);
        };
        const onResize = () => {
            trackWidth = trackRef.current?.offsetWidth ?? 0;
            onScroll();
        };

        root.dataset.scroll = 'on'; // activa el gris inicial solo con JS (sin JS el texto queda legible en blanco)
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onResize);
        };
    }, []);

    return (
        <section ref={rootRef} className="mv2-root relative py-20 md:py-32">
            {/* Cuadrícula muy sutil que se desvanece */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)',
                    backgroundSize: '64px 64px',
                    WebkitMaskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, #000 15%, transparent 75%)',
                    maskImage: 'radial-gradient(ellipse 75% 65% at 50% 50%, #000 15%, transparent 75%)',
                }}
            />
            <div className="relative mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <Row n="01" label={t('mission_title')} headline={t('mission_headline')} body={t('mission')} art={<MissionLine />} hid="mv2-mision" />

                {/* Separador con punto verde que avanza con el scroll */}
                <div ref={trackRef} aria-hidden="true" className="relative my-16 h-px bg-white/10 md:my-24">
                    <span
                        ref={dotRef}
                        className="absolute -top-[4.5px] left-0 h-2.5 w-2.5 rounded-full bg-[#a3e635]"
                        style={{ boxShadow: '0 0 12px 2px rgba(163,230,53,0.7)' }}
                    />
                </div>

                <Row n="02" label={t('vision_title')} headline={t('vision_headline')} body={t('vision')} art={<HorizonLine />} hid="mv2-vision" />
            </div>
        </section>
    );
}

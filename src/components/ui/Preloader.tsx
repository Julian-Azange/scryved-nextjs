'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { EASE_IN_OUT, EASE_OUT } from '@/src/components/motion/constants';
import { HERO_ENTRANCE_CSS, HERO_ENTRANCE_ID, markIntroDone } from '@/src/components/motion/intro';

/**
 * Loader de entrada minimalista (~3.5 s, solo la primera visita de la sesión).
 * Coreografía (segundos desde la hidratación):
 *   0.0–1.2  la "S" del logo se dibuja con trazo fino
 *   1.0–2.2  "SCRYVED" (Geist 200) se descifra letra por letra mientras las letras se acercan
 *   1.8–2.6  línea fina que se abre desde el centro + etiqueta "SOFTWARE STUDIO · PITALITO, HUILA"
 *   2.5–3.1  la "S" se rellena suavemente con el degradado
 *   ~3.0     pausa breve y cortina (0.8 s) que revela el Hero
 * El contador sigue el progreso real (fuentes + imágenes del hero), nunca antes de MIN_MS y con tope CAP_MS.
 * - Visitas siguientes: un script inline oculta el overlay antes del primer pintado y arranca la entrada CSS del Hero.
 * - LCP: el Hero se renderiza visible debajo del overlay desde el primer fotograma (ver motion/intro.ts).
 * - Reduced motion: todo estático (CSS) y fundido simple.
 * - Si el JS falla, una animación CSS retira el overlay a los FAILSAFE_S.
 */

const KEY = 'scryved:intro';
const WORD = 'SCRYVED';
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>';

const MIN_MS = 3000; // el contador no llega a 100 antes de que termine la coreografía
const MIN_MS_REDUCED = 900; // con reduced motion no hay coreografía que esperar
const CAP_MS = 4500; // tope: pase lo que pase, a 100 en este tiempo
const PAUSE_MS = 220; // respiro entre el 100 % y la cortina
const EXIT_S = 0.8;
const LIME_DELAY_S = 0.09;
const FAILSAFE_S = 7; // > CAP_MS + PAUSE + salida (y < FALLBACK_MS de intro.ts)

const DECRYPT_START = 1000;
const DECRYPT_STEP = 165; // ms entre letras resueltas
const SCRAMBLE_MS = 60;

// Mitad superior de la "S" (trazada sobre ICONO.png, 927×1312). La inferior es la misma rotada 180°.
const S_HALF =
    'M137 127 L660 438 L912 161 C790 40 640 0 490 0 C250 0 0 150 0 390 C0 600 110 730 267 872 L413 711 C250 520 137 350 137 127 Z';

// Corre durante el parseo: si ya se vio la intro en esta sesión, oculta el overlay y arranca
// la entrada CSS del Hero antes del primer pintado.
const SKIP_SCRIPT = `try{if(sessionStorage.getItem('${KEY}')){var h=document.head,s=document.createElement('style');s.textContent='.scry-preloader{display:none!important}';h.appendChild(s);var e=document.createElement('style');e.id='${HERO_ENTRANCE_ID}';e.textContent=${JSON.stringify(HERO_ENTRANCE_CSS)};h.appendChild(e)}}catch(_){}`;

const CSS = `
.scry-preloader{animation:scry-pl-failsafe .01s linear ${FAILSAFE_S}s forwards}
@keyframes scry-pl-failsafe{to{visibility:hidden;opacity:0;pointer-events:none}}
@media (prefers-reduced-motion: reduce){
.scry-pl-path{stroke-dasharray:none!important;stroke-dashoffset:0!important;fill-opacity:1!important}
.scry-pl-static{opacity:1!important;transform:none!important}
}
`;

function waitForAssets(onProgress: (frac: number) => void) {
    const tasks: Promise<unknown>[] = [];
    if (document.fonts?.ready) tasks.push(document.fonts.ready);
    document.querySelectorAll<HTMLImageElement>('#home img').forEach((img) => {
        if (img.complete) return;
        tasks.push(
            new Promise((res) => {
                img.addEventListener('load', res, { once: true });
                img.addEventListener('error', res, { once: true });
            }),
        );
    });
    if (!tasks.length) {
        onProgress(1);
        return;
    }
    let done = 0;
    tasks.forEach((p) => p.finally(() => onProgress(++done / tasks.length)));
}

export default function Preloader() {
    const [phase, setPhase] = useState<'run' | 'exit' | 'done'>('run');
    // Solo afecta a props de salida (no al marcado): sin desajuste de hidratación.
    const reduce = useReducedMotion() ?? false;
    const counterRef = useRef<HTMLSpanElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

    useEffect(() => {
        let seen = false;
        try {
            seen = !!sessionStorage.getItem(KEY);
            sessionStorage.setItem(KEY, '1');
        } catch {
            /* sin storage (modo privado estricto): se muestra la intro */
        }
        if (seen) {
            // El script inline ya ocultó el overlay y arrancó la entrada del Hero.
            markIntroDone();
            return;
        }

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        document.body.style.overflow = 'hidden';

        let real = 0;
        waitForAssets((f) => (real = f));

        const minMs = prefersReduced ? MIN_MS_REDUCED : MIN_MS;
        const start = performance.now();
        let shown = 0;
        let raf = 0;
        let lastScramble = 0;
        let doneAt = 0;

        const tick = (now: number) => {
            const t = now - start;

            const target = t >= CAP_MS ? 100 : Math.min(real, t / minMs) * 100;
            shown += (target - shown) * (prefersReduced ? 1 : 0.12);
            if (target === 100 && shown > 99.5) shown = 100;
            if (counterRef.current) counterRef.current.textContent = String(Math.floor(shown)).padStart(3, '0');
            if (barRef.current) barRef.current.style.transform = `scaleX(${shown / 100})`;

            // Descifrado: desde DECRYPT_START cada letra aparece cambiando y se resuelve en orden.
            if (!prefersReduced && now - lastScramble > SCRAMBLE_MS) {
                lastScramble = now;
                letterRefs.current.forEach((el, i) => {
                    if (!el) return;
                    const appearAt = DECRYPT_START + i * 60;
                    const resolveAt = DECRYPT_START + 250 + i * DECRYPT_STEP;
                    if (t < appearAt) return;
                    el.style.opacity = '1';
                    const resolved = t >= resolveAt;
                    el.textContent = resolved ? WORD[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
                    el.style.color = resolved ? '' : '#a3e635';
                });
            }

            if (shown >= 100) {
                if (!doneAt) doneAt = now;
                if (now - doneAt >= (prefersReduced ? 0 : PAUSE_MS)) {
                    letterRefs.current.forEach((el, i) => {
                        if (!el) return;
                        el.textContent = WORD[i];
                        el.style.opacity = '1';
                        el.style.color = '';
                    });
                    setPhase('exit');
                    markIntroDone();
                    return;
                }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            document.body.style.overflow = '';
        };
    }, []);

    useEffect(() => {
        if (phase === 'done') document.body.style.overflow = '';
    }, [phase]);

    if (phase === 'done') return null;

    const exiting = phase === 'exit';
    const t0 = DECRYPT_START / 1000;

    return (
        <>
            <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
            <style dangerouslySetInnerHTML={{ __html: CSS }} />
            <AnimatePresence onExitComplete={() => setPhase('done')}>
                {!exiting && (
                    <motion.div
                        key="preloader"
                        aria-hidden="true"
                        className="scry-preloader fixed inset-0 z-[9999] pointer-events-none"
                        exit={{ opacity: reduce ? 0 : 1 }}
                        transition={{ duration: reduce ? 0.4 : EXIT_S + LIME_DELAY_S }}
                    >
                        {/* Cortina verde: sale un poco después y deja una franja de luz al revelar. */}
                        <motion.div
                            className="absolute inset-0"
                            style={{ background: '#a3e635' }}
                            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
                            transition={{ duration: EXIT_S, ease: EASE_IN_OUT, delay: LIME_DELAY_S }}
                        />

                        <motion.div
                            className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden"
                            style={{ background: '#050505', color: '#ffffff' }}
                            initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                            exit={reduce ? undefined : { clipPath: 'inset(0% 0% 100% 0%)' }}
                            transition={{ duration: EXIT_S, ease: EASE_IN_OUT }}
                        >
                            {/* Brillo de fondo muy tenue */}
                            <div
                                className="absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
                                style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.08) 0%, transparent 65%)' }}
                            />

                            <motion.div
                                className="relative flex flex-col items-center"
                                exit={reduce ? undefined : { y: -40, opacity: 0 }}
                                transition={{ duration: EXIT_S * 0.7, ease: EASE_IN_OUT }}
                            >
                                {/* 1. "S" con trazo fino que se rellena al final */}
                                <svg viewBox="-20 -20 967 1352" className="h-[clamp(72px,13vmin,120px)] w-auto overflow-visible">
                                    <defs>
                                        <linearGradient id="scry-pl-grad" x1="0" y1="0" x2="0.6" y2="1">
                                            <stop offset="0%" stopColor="#b9f25c" />
                                            <stop offset="45%" stopColor="#a3e635" />
                                            <stop offset="100%" stopColor="#5f9a17" />
                                        </linearGradient>
                                    </defs>
                                    {[0, 180].map((rot) => (
                                        <motion.path
                                            key={rot}
                                            className="scry-pl-path"
                                            d={S_HALF}
                                            transform={rot ? 'rotate(180 463.5 656)' : undefined}
                                            stroke="#a3e635"
                                            // Trazo fino constante en pantalla (~1.25 px) sin importar la escala del SVG.
                                            strokeWidth={1.25}
                                            vectorEffect="non-scaling-stroke"
                                            strokeLinejoin="round"
                                            fill="url(#scry-pl-grad)"
                                            initial={{ pathLength: 0, fillOpacity: 0 }}
                                            animate={{ pathLength: 1, fillOpacity: 1 }}
                                            transition={{
                                                pathLength: { duration: 1.2, ease: EASE_IN_OUT, delay: rot ? 0.1 : 0 },
                                                fillOpacity: { duration: 0.6, ease: 'easeOut', delay: 2.5 },
                                            }}
                                        />
                                    ))}
                                </svg>

                                {/* 2. SCRYVED: peso 200. Las letras ya están en su sitio final y se acercan con
                                    translateX (no se anima letter-spacing: movería el layout y sumaría CLS). */}
                                <div className="mt-8 md:mt-10 flex items-start text-[clamp(2rem,7.5vw,5.75rem)] font-extralight leading-none tracking-[0.08em] pl-[0.08em]">
                                    {WORD.split('').map((ch, i) => (
                                        <motion.span
                                            key={i}
                                            className="scry-pl-static relative inline-block"
                                            initial={{ x: `${(i - (WORD.length - 1) / 2) * 0.42}em` }}
                                            animate={{ x: '0em' }}
                                            transition={{ duration: 1.3, ease: EASE_OUT, delay: t0 }}
                                        >
                                            <span className="invisible">{ch}</span>
                                            <span
                                                ref={(el) => {
                                                    letterRefs.current[i] = el;
                                                }}
                                                className="scry-pl-static absolute inset-0 text-center"
                                                style={{ opacity: 0 }}
                                            >
                                                {ch}
                                            </span>
                                        </motion.span>
                                    ))}
                                </div>

                                {/* 3. Línea que se abre desde el centro + etiqueta */}
                                <motion.div
                                    className="scry-pl-static mt-6 h-px w-[min(70vw,420px)] origin-center"
                                    style={{ background: 'linear-gradient(90deg, transparent, #a3e635, transparent)' }}
                                    initial={{ scaleX: 0, opacity: 0 }}
                                    animate={{ scaleX: 1, opacity: 1 }}
                                    transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.8 }}
                                />
                                <motion.p
                                    className="scry-pl-static mt-4 font-mono text-[9px] md:text-[10px] font-light uppercase tracking-[0.45em] text-white/55"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, ease: EASE_OUT, delay: 2.05 }}
                                >
                                    Software Studio <span className="text-[#a3e635]">·</span> Pitalito, Huila
                                </motion.p>
                            </motion.div>

                            {/* Contador y barra: pequeños y finos */}
                            <div className="absolute inset-x-0 bottom-0 px-6 pb-6 md:px-12 md:pb-10">
                                <div className="flex items-end justify-end">
                                    <span className="font-mono text-[11px] md:text-xs font-light tracking-[0.3em] tabular-nums text-white/60">
                                        <span ref={counterRef}>000</span>
                                        <span className="text-[#a3e635]">%</span>
                                    </span>
                                </div>
                                <div className="mt-3 h-px w-full bg-white/[0.07] overflow-hidden">
                                    <div
                                        ref={barRef}
                                        className="h-full w-full origin-left"
                                        style={{ background: '#a3e635', transform: 'scaleX(0)' }}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

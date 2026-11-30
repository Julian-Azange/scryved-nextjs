'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { cn } from '@/src/lib/utils';

/**
 * Manifiesto como lectura ligada al scroll: cada frase pasa de gris a blanco mientras el
 * bloque cruza la pantalla (solo opacity, sin re-render). La frase clave (la última) se pinta en verde.
 * Reduced motion: [data-motion] fuerza opacidad 1 → todo legible desde el inicio.
 */

// 38 %: aún "apagado", pero con contraste ≥ 3:1 para texto grande (WCAG AA).
const DIM = 0.38;

function Sentence({
    text,
    index,
    total,
    progress,
    highlight,
}: {
    text: string;
    index: number;
    total: number;
    progress: MotionValue<number>;
    highlight: boolean;
}) {
    // Cada frase se enciende en su tramo del recorrido, con un pequeño solape con la siguiente.
    const start = index / total;
    const end = Math.min(1, (index + 1.25) / total);
    const opacity = useTransform(progress, [start, end], [DIM, 1]);

    return (
        <motion.span
            data-motion
            style={{ opacity }}
            // box-decoration-break: clone → cada línea de la frase en cursiva conserva su relleno (no se corta la última letra).
            className={cn(highlight ? 'text-lime-gradient italic [-webkit-box-decoration-break:clone] [box-decoration-break:clone]' : 'text-white')}
        >
            {text}{' '}
        </motion.span>
    );
}

export default function Manifesto({ sentences, tag, highlightIndex }: { sentences: string[]; tag: string; highlightIndex: number }) {
    const ref = useRef<HTMLParagraphElement>(null);
    // 0 cuando el bloque asoma por abajo (80 % de la pantalla) y 1 cuando su final llega al 45 %.
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.45'] });

    return (
        <section className="relative py-24 md:py-36" aria-labelledby="manifesto-tag">
            <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-3">
                        <p id="manifesto-tag" className="sticky top-28 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                            <span className="h-px w-8 bg-[#a3e635]/60" />
                            {tag}
                        </p>
                    </div>
                    <p
                        ref={ref}
                        className="text-[clamp(1.65rem,3.9vw,4rem)] font-semibold leading-[1.12] tracking-[-0.03em] lg:col-span-9"
                    >
                        {sentences.map((s, i) => (
                            <Sentence
                                key={i}
                                text={s}
                                index={i}
                                total={sentences.length}
                                progress={scrollYProgress}
                                highlight={i === highlightIndex}
                            />
                        ))}
                    </p>
                </div>
            </div>
        </section>
    );
}

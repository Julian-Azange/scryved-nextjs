'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion';

/**
 * "SCRYVED." gigante del footer, en tres capas con el mismo layout:
 * 1. Contorno verde tenue (siempre visible, define la caja).
 * 2. Relleno con degradado que avanza de izquierda a derecha con el scroll (máscara con borde suave).
 * 3. Brillo que sigue al cursor (solo puntero fino; nada en táctil).
 * Con prefers-reduced-motion el relleno se muestra completo y sin brillo.
 * Solo se animan valores de motion (sin re-render de React por frame).
 */

// background-clip:text recorta lo que sale de la caja; con leading 0.75 hay que ampliarla
// y compensar con margen negativo para no mover el diseño.
const GLYPH_BOX: CSSProperties = {
    display: 'inline-block',
    padding: '0.14em 0.05em 0.1em',
    margin: '-0.14em -0.05em -0.1em',
};

const clipText = (backgroundImage: string): CSSProperties => ({
    ...GLYPH_BOX,
    backgroundImage,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
});

const FILL = {
    scry: clipText('linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 85%)'),
    ved: clipText('linear-gradient(180deg, #b9f25c 0%, rgba(163,230,53,0.55) 45%, rgba(95,154,23,0.06) 95%)'),
    // El punto es pequeño: color sólido, sin background-clip ni caja ampliada.
    dot: { color: '#a3e635' } as CSSProperties,
};

const OUTLINE: CSSProperties = {
    ...GLYPH_BOX,
    color: 'transparent',
    WebkitTextStroke: '1px rgba(163,230,53,0.22)',
};
const OUTLINE_DOT: CSSProperties = { color: 'transparent', WebkitTextStroke: '1px rgba(163,230,53,0.22)' };

const GLOW = clipText('linear-gradient(180deg, #d9ff8a 0%, #a3e635 55%, rgba(163,230,53,0.2) 100%)');

function Word({ scry, ved, dot }: { scry: CSSProperties; ved: CSSProperties; dot: CSSProperties }) {
    return (
        <>
            <span style={scry}>SCRY</span>
            <span style={ved}>VED</span>
            <span
                className="text-[clamp(1rem,4vw,6rem)] leading-none mb-[2vw] ml-1 md:ml-4"
                style={dot}
            >
                .
            </span>
        </>
    );
}

export default function FooterWordmark() {
    const ref = useRef<HTMLDivElement>(null);
    const wordRef = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const [finePointer, setFinePointer] = useState(false);

    useEffect(() => {
        setFinePointer(window.matchMedia('(hover: hover) and (pointer: fine)').matches);
    }, []);

    // 0 cuando el bloque asoma por abajo, 1 al llegar al final de la página.
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
    const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
    const fillTo = useTransform(smooth, [0.05, 0.7], [-12, 115]);
    const fillFrom = useTransform(fillTo, (v) => v - 12);
    const fillMask = useMotionTemplate`linear-gradient(90deg, #000 ${fillFrom}%, transparent ${fillTo}%)`;

    // Brillo del cursor (coordenadas relativas al bloque).
    const mx = useMotionValue(-9999);
    const my = useMotionValue(-9999);
    const glowOpacity = useSpring(0, { stiffness: 200, damping: 30 });
    const glowMask = useMotionTemplate`radial-gradient(circle clamp(120px, 16vw, 300px) at ${mx}px ${my}px, #000 0%, rgba(0,0,0,0.45) 45%, transparent 75%)`;

    const showGlow = finePointer && !reduce;

    const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const r = wordRef.current?.getBoundingClientRect();
        if (!r) return;
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
    };

    // La máscara recorta todo lo que sale de la caja (el punto y la cursiva sobresalen):
    // se amplía la capa con inset negativo y el mismo padding para que el texto no se mueva.
    const layer = 'absolute -inset-[0.2em] p-[0.2em] flex items-end justify-center pointer-events-none';

    return (
        <div
            ref={ref}
            aria-hidden="true"
            onPointerMove={showGlow ? onPointerMove : undefined}
            onPointerEnter={showGlow ? () => glowOpacity.set(1) : undefined}
            onPointerLeave={showGlow ? () => glowOpacity.set(0) : undefined}
            className="w-full flex justify-center pb-6 md:pb-10 pt-10 border-t border-white/5 relative z-10 overflow-hidden select-none"
        >
            <div ref={wordRef} className="relative text-[clamp(5rem,18vw,25rem)] leading-[0.75] font-black tracking-tighter">
                {/* 1. Contorno: define el tamaño */}
                <span className="flex items-end">
                    <Word scry={OUTLINE} ved={OUTLINE} dot={OUTLINE_DOT} />
                </span>

                {/* 2. Relleno ligado al scroll */}
                {/* Con reduced motion la máscara se anula por CSS (!important gana al estilo en línea
                    y evita el parpadeo de la hidratación; framer no limpia un MotionValue al cambiarlo). */}
                <motion.span
                    className={`${layer} motion-reduce:![mask-image:none] motion-reduce:![-webkit-mask-image:none]`}
                    style={{ WebkitMaskImage: fillMask, maskImage: fillMask }}
                >
                    <Word scry={FILL.scry} ved={FILL.ved} dot={FILL.dot} />
                </motion.span>

                {/* 3. Brillo que sigue al cursor */}
                {showGlow && (
                    <motion.span
                        className={layer}
                        style={{ opacity: glowOpacity, WebkitMaskImage: glowMask, maskImage: glowMask }}
                    >
                        <Word scry={GLOW} ved={GLOW} dot={{ color: '#d9ff8a' }} />
                    </motion.span>
                )}
            </div>
        </div>
    );
}

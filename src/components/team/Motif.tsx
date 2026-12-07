'use client';

import { useEffect } from 'react';
import type { TeamMotif } from '@/src/data/team';
import { usePlayback } from '@/src/components/tech/usePlayback';
import { rootClass } from '@/src/components/tech/pieces';

/**
 * Motivos animados del equipo (uno por área). SVG puro; los keyframes viven en globals.css (bloque
 * .motif). Base de src/components/tech: arrancan la primera vez que el motivo entra en pantalla,
 * se pausan fuera de ella y con la pestaña oculta (data-running), y se aceleran al pasar el cursor
 * por la tarjeta ([data-scene-hover]). Reduced motion: dibujo final estático.
 */
const S = { stroke: '#a3e635', fill: 'none', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function Code() {
    return (
        <g>
            <path d="M22 18 L10 40 L22 62" {...S} className="m-draw" pathLength={1} />
            <path d="M98 18 L110 40 L98 62" {...S} className="m-draw" pathLength={1} />
            {[
                { y: 28, w: 40, x: 34 },
                { y: 40, w: 30, x: 42 },
                { y: 52, w: 46, x: 34 },
            ].map((l, i) => (
                <rect key={i} x={l.x} y={l.y - 2.5} width={l.w} height="5" rx="2.5" fill="#a3e635" className="m-type" style={{ ['--i' as string]: i }} />
            ))}
            <rect x="82" y="49.5" width="3" height="7" fill="#d9ff8a" className="m-blink" />
        </g>
    );
}

function Growth() {
    return (
        <g>
            {[18, 30, 42, 54, 66].map((h, i) => (
                <rect key={i} x={18 + i * 17} y={70 - h} width="10" height={h} rx="2" fill="rgba(163,230,53,0.35)" className="m-bar" style={{ ['--i' as string]: i }} />
            ))}
            <path d="M14 56 L40 46 L58 50 L82 28 L106 14" {...S} className="m-draw" pathLength={1} />
            <path d="M96 12 L106 14 L104 24" {...S} className="m-draw m-late" pathLength={1} />
        </g>
    );
}

function Circuit() {
    const traces = ['M10 40 H40 L50 28 H74', 'M10 56 H30 L40 66 H86 L96 56 H110', 'M74 28 H96 L104 20', 'M60 28 V12', 'M86 66 V74'];
    const pads = [
        [74, 28],
        [110, 56],
        [104, 20],
        [60, 12],
        [86, 74],
        [10, 40],
        [10, 56],
    ];
    return (
        <g>
            {traces.map((d, i) => (
                <path key={i} d={d} {...S} strokeWidth={1.6} className="m-draw" pathLength={1} style={{ ['--i' as string]: i }} />
            ))}
            <rect x="46" y="34" width="28" height="18" rx="3" stroke="#a3e635" fill="#0b0f0b" strokeWidth="1.6" />
            {pads.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3" fill="#a3e635" className="m-glow" style={{ ['--i' as string]: i }} />
            ))}
        </g>
    );
}

function Mobile() {
    return (
        <g>
            <rect x="42" y="6" width="36" height="68" rx="7" {...S} />
            <rect x="54" y="10" width="12" height="3" rx="1.5" fill="#a3e635" />
            {[20, 34, 44, 54].map((y, i) => (
                <rect key={i} x="48" y={y} width={i === 0 ? 24 : 18 + (i % 2) * 6} height={i === 0 ? 10 : 5} rx="2" fill="#a3e635" className="m-pop" style={{ ['--i' as string]: i }} />
            ))}
            <circle cx="60" cy="66" r="4" {...S} strokeWidth={1.5} className="m-ripple" />
        </g>
    );
}

function Database() {
    return (
        <g>
            {[0, 1, 2].map((i) => (
                <g key={i} className="m-pop" style={{ ['--i' as string]: 2 - i }}>
                    <path d={`M36 ${20 + i * 18} v14 a24 7 0 0 0 48 0 v-14`} {...S} strokeWidth={1.6} />
                    <ellipse cx="60" cy={20 + i * 18} rx="24" ry="7" stroke="#a3e635" strokeWidth="1.6" fill="rgba(163,230,53,0.18)" />
                </g>
            ))}
        </g>
    );
}

function Bezier() {
    return (
        <g>
            <path d="M14 64 C34 4, 86 76, 106 16" {...S} className="m-draw" pathLength={1} />
            <path d="M14 64 L34 4 M106 16 L86 76" stroke="rgba(163,230,53,0.4)" strokeWidth="1" strokeDasharray="3 3" />
            {[
                [14, 64],
                [106, 16],
            ].map(([x, y], i) => (
                <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill="#050505" stroke="#a3e635" strokeWidth="1.5" />
            ))}
            {[
                [34, 4],
                [86, 76],
            ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.5" fill="#a3e635" className="m-glow" style={{ ['--i' as string]: i }} />
            ))}
        </g>
    );
}

function Spark() {
    return (
        <g>
            {Array.from({ length: 8 }, (_, i) => (
                <line key={i} x1="60" y1="40" x2={60 + Math.cos((i * Math.PI) / 4) * 28} y2={40 + Math.sin((i * Math.PI) / 4) * 28} {...S} className="m-ray" style={{ ['--i' as string]: i }} />
            ))}
            <circle cx="60" cy="40" r="6" fill="#a3e635" />
        </g>
    );
}

const MOTIFS: Record<TeamMotif, () => React.JSX.Element> = {
    code: Code,
    growth: Growth,
    circuit: Circuit,
    mobile: Mobile,
    database: Database,
    bezier: Bezier,
    spark: Spark,
};

export default function Motif({ kind, className }: { kind: TeamMotif; className?: string }) {
    const Draw = MOTIFS[kind] ?? Spark;
    const { ref, running, rootProps } = usePlayback<HTMLSpanElement>({ hoverRate: 1.6 });

    // Primera vez en pantalla → arrancan los trazos; después solo se pausan y reanudan (sin reinicios).
    useEffect(() => {
        if (running && ref.current) ref.current.dataset.started = 'true';
    }, [running, ref]);

    return (
        <span {...rootProps} aria-hidden="true" className={`${rootClass} motif-root block ${className ?? ''}`}>
            <svg viewBox="0 0 120 80" className="h-full w-full" focusable="false">
                <g className="motif">
                    <Draw />
                </g>
            </svg>
        </span>
    );
}

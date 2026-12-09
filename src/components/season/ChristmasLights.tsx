'use client';

import { useState, type CSSProperties } from 'react';

/**
 * Extensiones de luces navideñas para el loader: guirnaldas que cuelgan arriba y dos cordones
 * que bajan por los lados. Cada bombillo es un LED de extensión (casquillo, cristal en gota,
 * reflejo y halo).
 *
 * Coreografía (segundos desde el arranque del Preloader, vía var(--lag)):
 *   0,1 s  los cables bajan con fundido
 *   0,35 s los bombillos se encienden en cascada a lo largo de cada cable
 *   luego  cada bombillo pasa por tres colores (rojo, dorado, lima, azul hielo, blanco cálido) con un
 *          desfase según su posición: una ola de color recorre la extensión.
 * Solo se anima opacity y transform. Reduced motion: bombillos encendidos con un color fijo.
 */

type Vars = CSSProperties & Record<`--${string}`, string>;

const COLORS = ['#ff4b45', '#ffc23d', '#a3e635', '#5ec8ff', '#fff3d6'] as const;
const CYCLE_S = 3.6; // vuelta completa de color de un bombillo
const WAVE_S = 0.16; // desfase entre bombillos vecinos

type Bulb = { x: number; y: number; tilt: number; i: number };
type Strand = { d: string; bulbs: Bulb[]; delay: number };

const at = (s: number): CSSProperties => ({ animationDelay: `calc(${s}s - var(--lag))` });

/** Punto de una curva cuadrática. */
const quad = (p0: number, p1: number, p2: number, t: number) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;

function layout(W: number, H: number, mobile: boolean): Strand[] {
    const strands: Strand[] = [];
    let n = 0;

    // Arriba: guirnaldas entre puntos de anclaje, con la caída de un cable real.
    const swags = mobile ? 2 : W < 1200 ? 3 : 4;
    const top = 4;
    const dip = Math.min(mobile ? 46 : 78, H * 0.09);
    const perSwag = mobile ? 5 : 7;
    for (let s = 0; s < swags; s++) {
        const x0 = (W / swags) * s;
        const x2 = (W / swags) * (s + 1);
        const cx = (x0 + x2) / 2;
        const cy = top + dip * 2; // control: la curva baja hasta ~dip
        const bulbs: Bulb[] = [];
        for (let k = 1; k <= perSwag; k++) {
            const t = k / (perSwag + 1);
            const x = quad(x0, cx, x2, t);
            const y = quad(top, cy, top, t);
            const slope = (2 * (1 - t) * (cy - top) + 2 * t * (top - cy)) / (2 * (1 - t) * (cx - x0) + 2 * t * (x2 - cx));
            bulbs.push({ x, y, tilt: Math.atan(slope) * (180 / Math.PI) * 0.5 + (k % 2 ? 6 : -6), i: n++ });
        }
        strands.push({ d: `M${x0} ${top}Q${cx} ${cy} ${x2} ${top}`, bulbs, delay: 0.1 + s * 0.06 });
    }

    // Lados: cordones que bajan ondulando desde las esquinas.
    const len = H * (mobile ? 0.5 : 0.62);
    const amp = mobile ? 6 : 12;
    const edge = mobile ? 20 : 30;
    const count = mobile ? 6 : 8;
    for (const side of [-1, 1] as const) {
        const x0 = side < 0 ? edge : W - edge;
        const waves = 3;
        let d = `M${side < 0 ? 0 : W} ${top}Q${x0} ${top + 10} ${x0} ${top + 34}`;
        const y0 = top + 34;
        const step = (len - y0) / (waves * 2);
        for (let k = 0; k < waves * 2; k++) {
            const ya = y0 + step * k;
            const off = (k % 2 ? -1 : 1) * amp * side;
            d += `Q${x0 + off * 2} ${ya + step / 2} ${x0} ${ya + step}`;
        }
        const bulbs: Bulb[] = [];
        for (let k = 0; k < count; k++) {
            const y = y0 + ((len - y0) / count) * (k + 0.5);
            const phase = ((y - y0) / step) * Math.PI;
            const x = x0 + Math.sin(phase) * amp * side;
            bulbs.push({ x, y, tilt: (k % 2 ? 18 : -18) * side, i: n++ });
        }
        strands.push({ d, bulbs, delay: 0.18 });
    }
    return strands;
}

/** Bombillo LED colgando desde (0,0) hacia abajo. */
function BulbShape({ b, mobile, delay }: { b: Bulb; mobile: boolean; delay: number }) {
    const glass = 'M0 4.2C4.6 4.2 5.4 9 4.4 12.6C3.6 15.7 1.6 18.2 0 19.8C-1.6 18.2 -3.6 15.7 -4.4 12.6C-5.4 9 -4.6 4.2 0 4.2Z';
    const wave = -(b.i * WAVE_S);
    return (
        <g transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.tilt.toFixed(1)}) scale(${mobile ? 0.95 : 1.3})`}>
            {/* Cristal apagado (se ve antes de encender) */}
            <path d={glass} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.14)" strokeWidth="0.6" />
            {/* Encendido en cascada */}
            <g className="ssn-lgt-on" style={at(0.35 + delay + b.i * 0.035)}>
                {[0, 1, 2].map((k) => {
                    const c = COLORS[(b.i + k * 2) % COLORS.length];
                    const style: Vars = { '--cyc': `${CYCLE_S}s`, animationDelay: `${(wave - (k * CYCLE_S) / 3).toFixed(2)}s` };
                    return (
                        <g key={k} className={`ssn-lgt-c ssn-lgt-c${k}`} style={style}>
                            <circle cy="12.5" r="19" fill={`url(#ssn-halo-${COLORS.indexOf(c)})`} />
                            <path d={glass} fill={c} />
                            <ellipse cx="0" cy="13.2" rx="2.1" ry="3.6" fill="#ffffff" opacity="0.55" />
                        </g>
                    );
                })}
                {/* Destello blanco de vez en cuando (uno de cada cuatro bombillos) */}
                {b.i % 4 === 0 && (
                    <path
                        className="ssn-glint"
                        d="M0 5C.5 10.5 1.5 11.6 7 12.5C1.5 13.4 .5 14.5 0 20C-.5 14.5 -1.5 13.4 -7 12.5C-1.5 11.6 -.5 10.5 0 5Z"
                        fill="#ffffff"
                        style={{ animationDelay: `${(-(b.i * 0.53) % 2.8).toFixed(2)}s` }}
                    />
                )}
                {/* Reflejo del cristal */}
                <ellipse cx="-1.9" cy="9.4" rx="0.9" ry="2.4" fill="#ffffff" opacity="0.7" transform="rotate(14 -1.9 9.4)" />
            </g>
            {/* Casquillo */}
            <rect x="-2.7" y="-0.6" width="5.4" height="5.6" rx="1.1" fill="#1e2a14" stroke="#3d5126" strokeWidth="0.5" />
            <path d="M-2.7 1.4H2.7M-2.7 3.1H2.7" stroke="#4d6630" strokeWidth="0.5" />
        </g>
    );
}

export default function ChristmasLights({ stage }: { stage: HTMLElement }) {
    const [{ W, H, mobile, strands }] = useState(() => {
        const W = stage.clientWidth || window.innerWidth;
        const H = stage.clientHeight || window.innerHeight;
        const mobile = W < 768;
        return { W, H, mobile, strands: layout(W, H, mobile) };
    });

    return (
        <svg className="ssn-lights" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            <defs>
                {COLORS.map((c, i) => (
                    <radialGradient key={c} id={`ssn-halo-${i}`}>
                        <stop offset="0%" stopColor={c} stopOpacity="0.75" />
                        <stop offset="40%" stopColor={c} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={c} stopOpacity="0" />
                    </radialGradient>
                ))}
            </defs>
            {strands.map((s, si) => (
                <g key={si} className="ssn-strand" style={at(s.delay)}>
                    {/* Cable: verde muy oscuro con un brillo fino */}
                    <path d={s.d} fill="none" stroke="#24321a" strokeWidth="2.4" strokeLinecap="round" />
                    <path d={s.d} fill="none" stroke="#5d7a3a" strokeWidth="0.7" strokeLinecap="round" opacity="0.9" />
                    {s.bulbs.map((b) => (
                        <BulbShape key={b.i} b={b} mobile={mobile} delay={s.delay} />
                    ))}
                </g>
            ))}
        </svg>
    );
}

/** Tira mínima de LEDs bajo el saludo: misma ola de color que las extensiones. */
export function MiniLights({ count = 11, from = 1.6 }: { count?: number; from?: number }) {
    const gap = 14;
    const w = (count - 1) * gap + 12;
    return (
        <svg className="ssn-mini" width={w} height="14" viewBox={`0 0 ${w} 14`} aria-hidden="true" focusable="false">
            <path d={`M0 4Q${w / 4} 9 ${w / 2} 4T${w} 4`} fill="none" stroke="#2c3b1f" strokeWidth="1" />
            {Array.from({ length: count }, (_, i) => {
                const x = 6 + i * gap;
                const y = 4 + Math.abs(Math.sin(((x / w) * 2) * Math.PI)) * 3.2;
                return (
                    <g key={i} className="ssn-lgt-on" style={at(from + i * 0.05)}>
                        {[0, 1, 2].map((k) => (
                            <circle
                                key={k}
                                className={`ssn-lgt-c ssn-lgt-c${k}`}
                                cx={x}
                                cy={y + 2.6}
                                r="2.6"
                                fill={COLORS[(i + k * 2) % COLORS.length]}
                                style={{ '--cyc': `${CYCLE_S}s`, animationDelay: `${(-(i * WAVE_S) - (k * CYCLE_S) / 3).toFixed(2)}s`, filter: `drop-shadow(0 0 3px ${COLORS[(i + k * 2) % COLORS.length]})` } as Vars}
                            />
                        ))}
                    </g>
                );
            })}
        </svg>
    );
}

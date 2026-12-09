'use client';

import { useState, type CSSProperties } from 'react';

/**
 * Alumbrado navideño del loader, al estilo de los alumbrados colombianos: mangueras de LED
 * modernas, mucho brillo y secuencias rápidas.
 *
 * - Arriba: guirnaldas de LED con la bandera (amarillo, amarillo, azul, rojo: la proporción 2:1:1),
 *   con una persecución que corre a lo largo del cable.
 * - Colgando de las guirnaldas: una cortina de "lluvia" (tubos meteoro) en colores de Navidad
 *   (blanco cálido, verde, rojo): la luz baja por cada tira como una gota.
 * - A los lados: cordones de LED que bajan ondulando, con colores de Navidad y persecución.
 * - Destellos blancos dobles (estrobo) salpicados al azar.
 *
 * Cada LED es un nodo HTML con un degradado radial (núcleo blanco, color y halo); solo se anima
 * su opacidad, que el navegador compone sin repintar. Los cables son un SVG estático.
 * Coreografía (segundos desde el arranque del Preloader, vía var(--lag)):
 *   0,1 s  los cables bajan con fundido
 *   0,35 s los LED se encienden en cascada
 *   1,6 s  empiezan las secuencias (persecución, lluvia y estrobos)
 * Reduced motion: todo encendido y quieto.
 */

type Vars = CSSProperties & Record<`--${string}`, string>;

const Y = '#ffd21f'; // amarillo bandera
const B = '#2f7bff'; // azul bandera (más claro para el fondo negro)
const R = '#ff2a3d'; // rojo bandera
const FLAG = [Y, Y, B, R] as const;
const XMAS = ['#fff1cf', '#3ddc6e', '#ff2a3d', '#ffd21f', '#a3e635'] as const;

const CHASE_S = 1.2; // vuelta de la persecución
const CHASE_STEP = CHASE_S / 8; // desfase entre LED vecinos: 4 encendidos, 4 a media luz
const RAIN_S = 1.6; // caída de una gota de luz por la tira
const SEQ_AT = 1.6; // inicio de las secuencias (después de que todo se encendió)

type Led = { x: number; y: number; c: string; on: number; seq: string; strobe?: number };
type Strand = { d: string; leds: Led[]; delay: number };

const at = (s: number) => `calc(${s.toFixed(2)}s - var(--lag))`;
const quad = (p0: number, p1: number, p2: number, t: number) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
const mod = (a: number, m: number) => ((a % m) + m) % m;

/** Pseudoaleatorio estable por índice (la misma cortina en cada render). */
const rnd = (i: number) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
};

function layout(W: number, H: number, mobile: boolean): Strand[] {
    const strands: Strand[] = [];
    let n = 0;
    const top = 4;
    const strobe = (i: number) => (rnd(i + 7) < 0.16 ? 1.7 + rnd(i + 3) * 1.1 : undefined);

    // Arriba: guirnaldas con la bandera y, colgando, la cortina de lluvia.
    const swags = mobile ? 2 : W < 1200 ? 3 : 4;
    const dip = Math.min(mobile ? 40 : 70, H * 0.08);
    const gap = mobile ? 15 : 19;
    const dropGap = mobile ? 30 : 42;
    const dropMax = Math.min(mobile ? 64 : 110, H * 0.12);
    for (let s = 0; s < swags; s++) {
        const x0 = (W / swags) * s;
        const x2 = (W / swags) * (s + 1);
        const cx = (x0 + x2) / 2;
        const cy = top + dip * 2;
        const delay = 0.1 + s * 0.06;
        const leds: Led[] = [];
        let d = `M${x0} ${top}Q${cx} ${cy} ${x2} ${top}`;
        const count = Math.max(4, Math.round((x2 - x0) / gap));
        for (let k = 1; k < count; k++) {
            const t = k / count;
            const i = n++;
            leds.push({
                x: quad(x0, cx, x2, t),
                y: quad(top, cy, top, t),
                c: FLAG[i % FLAG.length],
                on: 0.35 + delay + k * 0.018,
                seq: `ssn-chase ${CHASE_S}s linear ${at(SEQ_AT + mod(-i * CHASE_STEP, CHASE_S))} infinite`,
                strobe: strobe(i),
            });
        }
        // Cortina: tiras verticales que cuelgan del cable, de largo variable.
        const drops = Math.max(2, Math.round((x2 - x0) / dropGap));
        for (let k = 1; k < drops; k++) {
            const t = k / drops;
            const x = quad(x0, cx, x2, t);
            const y = quad(top, cy, top, t);
            const len = dropMax * (0.35 + rnd(s * 50 + k) * 0.65);
            const color = XMAS[(s * 7 + k) % 3];
            d += `M${x.toFixed(1)} ${y.toFixed(1)}V${(y + len).toFixed(1)}`;
            const per = Math.max(2, Math.round(len / (mobile ? 11 : 13)));
            const offset = rnd(s * 31 + k * 3) * RAIN_S;
            for (let j = 1; j <= per; j++) {
                const i = n++;
                leds.push({
                    x,
                    y: y + (len * j) / per,
                    c: color,
                    on: 0.5 + delay + t * 0.4 + j * 0.03,
                    seq: `ssn-rain ${RAIN_S}s linear ${at(SEQ_AT + mod(j * 0.09 - offset, RAIN_S))} infinite`,
                    strobe: strobe(i),
                });
            }
        }
        strands.push({ d, leds, delay });
    }

    // Lados: cordones de Navidad que bajan ondulando desde las esquinas.
    const len = H * (mobile ? 0.5 : 0.62);
    const amp = mobile ? 6 : 12;
    const edge = mobile ? 18 : 28;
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
        const leds: Led[] = [];
        const count = Math.round((len - y0) / (mobile ? 17 : 20));
        for (let k = 0; k < count; k++) {
            const y = y0 + ((len - y0) / count) * (k + 0.5);
            const phase = ((y - y0) / step) * Math.PI;
            const i = n++;
            leds.push({
                x: x0 + Math.sin(phase) * amp * side,
                y,
                c: XMAS[k % XMAS.length],
                on: 0.45 + k * 0.03,
                seq: `ssn-chase ${CHASE_S}s linear ${at(SEQ_AT + mod(-k * CHASE_STEP, CHASE_S))} infinite`,
                strobe: strobe(i),
            });
        }
        strands.push({ d, leds, delay: 0.18 });
    }
    return strands;
}

function LedDot({ l }: { l: Led }) {
    const style: Vars = {
        left: `${l.x.toFixed(1)}px`,
        top: `${l.y.toFixed(1)}px`,
        '--c': l.c,
        animation: `ssn-led-in .3s cubic-bezier(0,0,.2,1) ${at(l.on)} both, ${l.seq}`,
    };
    return (
        <>
            <i className="ssn-led" style={style} />
            {l.strobe && (
                <i
                    className="ssn-strobe"
                    style={{ left: `${l.x.toFixed(1)}px`, top: `${l.y.toFixed(1)}px`, animationDuration: `${l.strobe.toFixed(2)}s`, animationDelay: at(SEQ_AT + l.strobe * rnd(l.x + l.y)) }}
                />
            )}
        </>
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
        <div className={mobile ? 'ssn-lights ssn-lights--m' : 'ssn-lights'} aria-hidden="true">
            {strands.map((s, si) => (
                <div key={si} className="ssn-strand" style={{ animationDelay: at(s.delay) }}>
                    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} focusable="false">
                        <path d={s.d} fill="none" stroke="#0d1409" strokeWidth="2" strokeLinecap="round" />
                        <path d={s.d} fill="none" stroke="#2f4222" strokeWidth="0.8" strokeLinecap="round" />
                    </svg>
                    {s.leds.map((l, i) => (
                        <LedDot key={i} l={l} />
                    ))}
                </div>
            ))}
        </div>
    );
}

/** Tira mínima de LED bajo el saludo: la bandera con la misma persecución. */
export function MiniLights({ count = 11, from = 1.6 }: { count?: number; from?: number }) {
    const gap = 14;
    const w = (count - 1) * gap + 12;
    return (
        <span className="ssn-mini" style={{ width: w }} aria-hidden="true">
            <svg width={w} height="14" viewBox={`0 0 ${w} 14`} focusable="false">
                <path d={`M0 4Q${w / 4} 9 ${w / 2} 4T${w} 4`} fill="none" stroke="#1d2814" strokeWidth="1" />
            </svg>
            {Array.from({ length: count }, (_, i) => {
                const x = 6 + i * gap;
                const y = 4 + Math.abs(Math.sin((x / w) * 2 * Math.PI)) * 3.2 + 2.4;
                const style: Vars = {
                    left: `${x}px`,
                    top: `${y.toFixed(1)}px`,
                    '--c': FLAG[i % FLAG.length],
                    animation: `ssn-led-in .3s cubic-bezier(0,0,.2,1) ${at(from + i * 0.05)} both, ssn-chase ${CHASE_S}s linear ${at(from + 0.8 + mod(-i * CHASE_STEP, CHASE_S))} infinite`,
                };
                return <i key={i} className="ssn-led" style={style} />;
            })}
        </span>
    );
}

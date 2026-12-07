'use client';

import type { CSSProperties, ReactNode } from 'react';
import { SEQ_CSS, SEQ_STYLE_ID, seq } from '../sequence.css';
import { STATS_CSS, STATS_STYLE_ID, stats as st } from './stats.css';
import { DrawPath, LIME, STROKE, STROKE_SOFT, SURFACE, cx, onceClass, pieceClass, rootClass } from '../pieces';
import { SCENE_EASE_VARS, usePlayback } from '../usePlayback';

/**
 * Ilustraciones pequeñas de Stats, mismo estilo que las escenas del Hero y el banner de
 * Servicio técnico. Cada una corre solo con `enabled` (la cifra terminó de contar), en pantalla
 * y con la pestaña visible.
 */

type ArtProps = { enabled: boolean; className?: string };

const at = (...c: (string | false | undefined)[]) => cx(pieceClass, onceClass, seq.at, ...c);
const v = (vars: Record<string, string | number>, extra?: CSSProperties) => ({ ...vars, ...extra }) as CSSProperties;

function ArtRoot({ enabled, className, viewBox, children, sequence = '2.4s' }: ArtProps & { viewBox: string; children: ReactNode; sequence?: string }) {
    const { rootProps } = usePlayback({ enabled });
    return (
        <div {...rootProps} aria-hidden="true" className={cx(rootClass, className)} style={{ ...SCENE_EASE_VARS, '--scene-t': sequence } as CSSProperties}>
            {/* CSS en el chunk diferido; React lo inserta una sola vez en <head> */}
            <style href={SEQ_STYLE_ID} precedence="tech">
                {SEQ_CSS}
            </style>
            <style href={STATS_STYLE_ID} precedence="tech">
                {STATS_CSS}
            </style>
            <svg viewBox={viewBox} className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.9}>
                {children}
            </svg>
        </div>
    );
}

/* ═══ 12 / En línea: tablero con una luz por proyecto ═══ */
export function OnlineBoard({ enabled, className, count, highlight }: ArtProps & { count: number; highlight: number | null }) {
    const n = Math.max(1, count);
    const x0 = 40;
    const step = n > 1 ? 166 / (n - 1) : 0;
    return (
        <ArtRoot enabled={enabled} className={className} viewBox="0 0 220 40">
            <rect x="1" y="4" width="218" height="32" rx="6" fill={SURFACE} stroke={STROKE} />
            <path d="M10 14 H24 M10 20 H24 M10 26 H24" stroke={STROKE_SOFT} />
            <path d="M30 9 V31" stroke={STROKE_SOFT} />
            {Array.from({ length: n }, (_, i) => {
                const x = x0 + i * step;
                return (
                    <g key={i}>
                        <circle cx={x} cy="20" r="3.6" fill="rgba(255,255,255,0.07)" stroke="none" />
                        <circle className={cx(pieceClass, st.led)} style={v({ '--i': i })} cx={x} cy="20" r="2.6" fill={LIME} stroke="none" />
                        <circle className={cx(pieceClass, st.highlight)} data-on={highlight === i} cx={x} cy="20" r="6.5" stroke={LIME} strokeWidth={1} />
                    </g>
                );
            })}
        </ArtRoot>
    );
}

/* ═══ 2 países: globo lineal, dos pines y la conexión entre Colombia y Perú ═══ */
const PINS = [
    { x: 40, y: 22 }, // Colombia
    { x: 31, y: 40 }, // Perú
];

function Pin({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <path d="M0 0 C-1 -2 -3.6 -3.8 -3.6 -6.6 A3.6 3.6 0 1 1 3.6 -6.6 C3.6 -3.8 1 -2 0 0 Z" fill={LIME} stroke="#050505" strokeWidth={0.6} />
            <circle cx="0" cy="-6.6" r="1.3" fill="#050505" stroke="none" />
        </g>
    );
}

export function CountriesGlobe({ enabled, className }: ArtProps) {
    return (
        <ArtRoot enabled={enabled} className={className} viewBox="0 0 72 64" sequence="2.6s">
            <DrawPath anim={at(seq.draw)} style={v({ '--d': 0 })} d="M36 6 A26 26 0 1 1 35.99 6" stroke={STROKE} />
            <DrawPath anim={at(seq.draw)} style={v({ '--d': 0.08 })} d="M36 6 A10 26 0 1 0 36 58 A10 26 0 1 0 36 6" stroke={STROKE_SOFT} />
            <DrawPath anim={at(seq.draw)} style={v({ '--d': 0.14 })} d="M36 6 A19 26 0 1 0 36 58 A19 26 0 1 0 36 6" stroke={STROKE_SOFT} />
            <DrawPath anim={at(seq.draw)} style={v({ '--d': 0.1 })} d="M10 32 H62 M13.5 19 H58.5 M13.5 45 H58.5" stroke={STROKE_SOFT} />
            {/* Conexión */}
            <DrawPath anim={at(seq.draw)} style={v({ '--d': 0.58 })} d="M40 22 Q50 32 31 40" stroke="rgba(163,230,53,0.75)" strokeWidth={1} />
            {PINS.map((p, i) => (
                <g key={i}>
                    <ellipse className={cx(pieceClass, st.pinPulse)} style={v({ '--i': i })} cx={p.x} cy={p.y} rx="4" ry="2" stroke={LIME} />
                    <ellipse className={at(seq.ripple)} style={v({ '--d': 0.44 + i * 0.12 })} cx={p.x} cy={p.y} rx="4" ry="2" stroke={LIME} />
                    <g className={at(seq.drop)} style={v({ '--d': 0.3 + i * 0.12 })}>
                        <Pin x={p.x} y={p.y} />
                    </g>
                </g>
            ))}
        </ArtRoot>
    );
}

/* ═══ Personas en el equipo: red de nodos (tantos como la cifra) ═══ */
type Node = { x: number; y: number; depth: number };

function teamLayout(count: number) {
    const nodes: Node[] = [{ x: 66, y: 32, depth: 0 }];
    const inner = Math.min(6, Math.max(0, count - 1));
    const outer = Math.max(0, count - 1 - inner);
    // Equipo pequeño (sin anillo exterior): el anillo interior se abre a todo el lienzo como una
    // órbita alrededor del centro, y sus uniones siguen la elipse (arcos) en vez de líneas rectas.
    const wide = outer === 0;
    const rx = wide ? 46 : 25;
    const ry = wide ? 21 : 14;
    // Giro de un octavo de vuelta: los nodos no quedan sobre los ejes (se lee como órbita, no como mira).
    const turn = wide ? -Math.PI / 8 : 0;
    for (let i = 0; i < inner; i++) {
        const a = (i / inner) * Math.PI * 2 - Math.PI / 2 + turn;
        nodes.push({ x: 66 + Math.cos(a) * rx, y: 32 + Math.sin(a) * ry, depth: 1 });
    }
    for (let i = 0; i < outer; i++) {
        const a = (i / outer) * Math.PI * 2 - Math.PI / 2 + Math.PI / outer;
        nodes.push({ x: 66 + Math.cos(a) * 56, y: 32 + Math.sin(a) * 25, depth: 2 });
    }
    const edges: { a: number; b: number; depth: number; arc?: boolean }[] = [];
    const ring1 = nodes.map((n, i) => (n.depth === 1 ? i : -1)).filter((i) => i > 0);
    const ring2 = nodes.map((n, i) => (n.depth === 2 ? i : -1)).filter((i) => i > 0);
    ring1.forEach((i, k) => {
        edges.push({ a: 0, b: i, depth: 1 });
        if (ring1.length > 2) edges.push({ a: i, b: ring1[(k + 1) % ring1.length], depth: 1, arc: wide });
    });
    ring2.forEach((i, k) => {
        // Cada nodo exterior se une al interior más cercano y a su vecino.
        const near = ring1.length
            ? ring1.reduce((best, j) => (Math.hypot(nodes[j].x - nodes[i].x, nodes[j].y - nodes[i].y) < Math.hypot(nodes[best].x - nodes[i].x, nodes[best].y - nodes[i].y) ? j : best), ring1[0])
            : 0;
        edges.push({ a: near, b: i, depth: 2 });
        if (k < ring2.length - 1) edges.push({ a: i, b: ring2[k + 1], depth: 2 });
    });
    // Con pocos nodos cada avatar se dibuja más grande (misma proporción).
    return { nodes, edges, rx, ry, scale: wide ? 1.3 : 1 };
}

export function TeamNetwork({ enabled, className, count }: ArtProps & { count: number }) {
    const { nodes, edges, rx, ry, scale: k } = teamLayout(Math.max(1, count));
    return (
        <ArtRoot enabled={enabled} className={className} viewBox="0 0 132 64">
            {edges.map((e, i) => {
                const A = nodes[e.a];
                const B = nodes[e.b];
                const d = `M${A.x.toFixed(1)} ${A.y.toFixed(1)} ${e.arc ? `A${rx} ${ry} 0 0 1` : 'L'} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`;
                return (
                    <g key={i}>
                        <DrawPath anim={at(seq.draw)} style={v({ '--d': 0.08 + e.depth * 0.16 + (i % 4) * 0.02 })} d={d} stroke={STROKE} />
                        <path className={cx(pieceClass, st.wave)} style={v({ '--depth': e.depth })} d={d} stroke={LIME} strokeWidth={1.1} />
                    </g>
                );
            })}
            {nodes.map((n, i) => (
                <g key={i} className={at(seq.popIn)} style={v({ '--d': n.depth * 0.16 })}>
                    <circle cx={n.x} cy={n.y} r={4 * k} fill={SURFACE} stroke={i === 0 ? LIME : 'rgba(255,255,255,0.38)'} />
                    <circle cx={n.x} cy={n.y - 1.1 * k} r={1.1 * k} fill="rgba(255,255,255,0.55)" stroke="none" />
                    <path d={`M${n.x - 1.9 * k} ${n.y + 2.3 * k} A${1.9 * k} ${1.9 * k} 0 0 1 ${n.x + 1.9 * k} ${n.y + 2.3 * k}`} stroke="rgba(255,255,255,0.55)" strokeWidth={0.7} />
                    <circle className={cx(pieceClass, st.wave)} style={v({ '--depth': n.depth })} cx={n.x} cy={n.y} r={4 * k} stroke={LIME} strokeWidth={1.1} />
                </g>
            ))}
        </ArtRoot>
    );
}

/* ═══ 360°: diseño, desarrollo, servidores y soporte ═══ */
function arc(cx0: number, cy0: number, r: number, from: number, to: number) {
    const p = (deg: number) => {
        const a = ((deg - 90) * Math.PI) / 180;
        return `${(cx0 + r * Math.cos(a)).toFixed(2)} ${(cy0 + r * Math.sin(a)).toFixed(2)}`;
    };
    return `M${p(from)} A${r} ${r} 0 0 1 ${p(to)}`;
}

const ICONS = [
    'M0 -3.6 L3 0.8 L0 3.6 L-3 0.8 Z M0 -3.6 V0.6', // diseño: plumilla
    'M-1.4 -3 L-4 0 L-1.4 3 M1.4 -3 L4 0 L1.4 3', // desarrollo: código
    'M-3.6 -3.4 H3.6 V-0.4 H-3.6 Z M-3.6 0.6 H3.6 V3.6 H-3.6 Z', // servidores
    'M-3.2 3.2 L0.6 -0.6 M0.6 -0.6 A2.4 2.4 0 1 1 3.3 -3.3 L2 -2 L2.7 -1.3', // soporte: llave
];

export function FullCycleRing({ enabled, className }: ArtProps) {
    const c = 32;
    return (
        <ArtRoot enabled={enabled} className={className} viewBox="0 0 64 64">
            <g className={cx(pieceClass, st.spin)}>
                <circle cx={c} cy={c} r="29" stroke="rgba(255,255,255,0.08)" strokeDasharray="1 3" />
                {ICONS.map((icon, i) => {
                    const from = i * 90 + 5;
                    const to = i * 90 + 85;
                    const mid = ((i * 90 + 45 - 90) * Math.PI) / 180;
                    const ix = c + Math.cos(mid) * 11;
                    const iy = c + Math.sin(mid) * 11;
                    return (
                        <g key={i}>
                            <DrawPath anim={at(seq.draw)} style={v({ '--d': i * 0.1 })} d={arc(c, c, 22, from, to)} stroke="rgba(255,255,255,0.16)" strokeWidth={3} />
                            <path className={cx(pieceClass, st.segLit)} style={v({ '--i': i })} d={arc(c, c, 22, from, to)} stroke={LIME} strokeWidth={3} />
                            <g transform={`translate(${ix.toFixed(2)} ${iy.toFixed(2)})`}>
                                <g className={cx(pieceClass, st.spinBack)}>
                                    <circle r="5" fill="transparent" stroke="none" />
                                    <path d={icon} stroke="rgba(255,255,255,0.45)" strokeWidth={0.9} />
                                    <path className={cx(pieceClass, st.segLit)} style={v({ '--i': i })} d={icon} stroke={LIME} strokeWidth={0.9} />
                                </g>
                            </g>
                        </g>
                    );
                })}
            </g>
        </ArtRoot>
    );
}

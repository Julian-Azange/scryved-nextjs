'use client';

import { useEffect, useId, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/src/i18n/routing';
import AnimScope from '@/src/components/motion/AnimScope';
import { S_HALF, S_ROTATE } from '@/src/components/brand/sMark';
import { cn } from '@/src/lib/utils';

/**
 * "De Pitalito al mundo": nodo central (Scryved, Pitalito) con líneas que se dibujan hacia los
 * 5 proyectos en producción. Animación SVG/CSS (stroke-dashoffset + transform/opacity), arranca al
 * entrar en pantalla y se pausa fuera (AnimScope). Los nodos son botones reales (hover, foco,
 * toque → aria-expanded) que muestran el detalle en un panel con enlace al portafolio.
 * Reduced motion: líneas dibujadas y nodos quietos (CSS en globals.css, bloque .pgraph).
 */

export type GraphProject = { id: string; title: string; category: string; location: string; tagline: string };

const W = 500;
const H = 400;
const CENTER = { x: 250, y: 205 };

// Posición en el lienzo y curvatura de cada línea (composición, no geografía exacta).
const LAYOUT: Record<string, { x: number; y: number; bend: number; side: 'left' | 'right' }> = {
    // Etiquetas separadas en vertical para que no se pisen ni a 360 px.
    antojo: { x: 86, y: 66, bend: -40, side: 'left' },
    freedom: { x: 424, y: 120, bend: 34, side: 'right' },
    fonosalud: { x: 434, y: 292, bend: 40, side: 'right' },
    dulcemartina: { x: 292, y: 356, bend: -26, side: 'left' },
    primecredit: { x: 78, y: 300, bend: 44, side: 'left' },
};

function curve(x: number, y: number, bend: number) {
    const mx = (CENTER.x + x) / 2;
    const my = (CENTER.y + y) / 2;
    const dx = x - CENTER.x;
    const dy = y - CENTER.y;
    const len = Math.hypot(dx, dy) || 1;
    // Punto de control desplazado en perpendicular → curva suave
    const cx = mx + (-dy / len) * bend;
    const cy = my + (dx / len) * bend;
    return `M${CENTER.x} ${CENTER.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`;
}

export default function ProjectGraph({
    projects,
    title,
    centerLabel,
    hint,
    cta,
    label,
}: {
    projects: GraphProject[];
    title: string;
    centerLabel: string;
    hint: string;
    cta: string;
    label: string;
}) {
    const [active, setActive] = useState<string | null>(null);
    // El SVG decorativo se monta cuando el hilo principal queda libre: el primer fotograma (el del LCP)
    // solo pinta texto y la caja (de tamaño fijo, sin CLS) y no compite con la carga.
    const [svgReady, setSvgReady] = useState(false);
    useEffect(() => {
        const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
        if (w.requestIdleCallback) {
            const id = w.requestIdleCallback(() => setSvgReady(true), { timeout: 1500 });
            return () => w.cancelIdleCallback?.(id);
        }
        const id = window.setTimeout(() => setSvgReady(true), 300);
        return () => window.clearTimeout(id);
    }, []);
    const panelId = useId();
    const nodes = projects.filter((p) => LAYOUT[p.id]);
    const current = nodes.find((p) => p.id === active) ?? null;

    return (
        <figure className="relative w-full">
            <figcaption className="mb-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
                <span className="h-px w-8 bg-[#a3e635]/60" />
                {title}
            </figcaption>

            {/* Lienzo con proporción fija (sin CLS) */}
            <div
                className="relative aspect-[5/4] w-full overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-[#070907]"
                style={{
                    // Puntos tipo código como fondo CSS (más barato que un <pattern> SVG a pantalla completa)
                    backgroundImage: 'radial-gradient(rgba(163,230,53,0.16) 0.9px, transparent 1px)',
                    backgroundSize: '4% 5%',
                }}
            >
                <AnimScope className="pgraph absolute inset-0">
                    {svgReady && (
                    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={label}>
                        <defs>
                            <radialGradient id="pg-glow" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="rgba(163,230,53,0.28)" />
                                <stop offset="100%" stopColor="rgba(163,230,53,0)" />
                            </radialGradient>
                            <radialGradient id="pg-fade" cx="50%" cy="52%" r="62%">
                                <stop offset="55%" stopColor="#070907" stopOpacity="0" />
                                <stop offset="100%" stopColor="#070907" stopOpacity="1" />
                            </radialGradient>
                        </defs>

                        {/* Fondo: puntos tipo código + curvas de nivel alrededor del centro */}
                        <g className="pgraph-topo" fill="none" stroke="rgba(163,230,53,0.09)" strokeWidth="1">
                            {[46, 86, 128, 172, 218].map((r, i) => (
                                <ellipse key={r} cx={CENTER.x} cy={CENTER.y} rx={r * 1.25} ry={r * 0.92} transform={`rotate(${-8 + i * 4} ${CENTER.x} ${CENTER.y})`} />
                            ))}
                        </g>
                        <rect width={W} height={H} fill="url(#pg-fade)" />

                        {/* Líneas: trazo que se dibuja + pulso que viaja */}
                        <g fill="none" strokeLinecap="round">
                            {nodes.map((p, i) => {
                                const l = LAYOUT[p.id];
                                const d = curve(l.x, l.y, l.bend);
                                const on = active === p.id;
                                return (
                                    <g key={p.id} style={{ ['--d' as string]: `${0.25 + i * 0.18}s` }}>
                                        <path d={d} pathLength={1} className="pgraph-line" stroke={on ? '#a3e635' : 'rgba(163,230,53,0.45)'} strokeWidth={on ? 1.6 : 1} />
                                        <path d={d} pathLength={1} className="pgraph-flow" stroke="#d9ff8a" strokeWidth="2" />
                                    </g>
                                );
                            })}
                        </g>

                        {/* Nodos de proyecto */}
                        {nodes.map((p, i) => {
                            const l = LAYOUT[p.id];
                            const on = active === p.id;
                            return (
                                <g key={p.id} className="pgraph-node" style={{ ['--d' as string]: `${0.9 + i * 0.18}s` }}>
                                    <circle cx={l.x} cy={l.y} r="14" className="pgraph-ring" fill="none" stroke="#a3e635" strokeWidth="1" />
                                    <circle cx={l.x} cy={l.y} r={on ? 7 : 5.5} fill={on ? '#a3e635' : '#0b0f0b'} stroke="#a3e635" strokeWidth="1.5" />
                                </g>
                            );
                        })}

                        {/* Nodo central: la "S" de Scryved */}
                        <circle cx={CENTER.x} cy={CENTER.y} r="64" fill="url(#pg-glow)" />
                        <circle cx={CENTER.x} cy={CENTER.y} r="30" className="pgraph-ring pgraph-ring--center" fill="none" stroke="#a3e635" strokeWidth="1" />
                        <circle cx={CENTER.x} cy={CENTER.y} r="24" fill="#050505" stroke="#a3e635" strokeWidth="1.25" />
                        <g transform={`translate(${CENTER.x - 9.3} ${CENTER.y - 13.1}) scale(0.02)`} fill="#a3e635">
                            <path d={S_HALF} />
                            <path d={S_HALF} transform={S_ROTATE} />
                        </g>
                    </svg>
                    )}
                </AnimScope>

                {/* Etiqueta del centro */}
                <span
                    className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-[#a3e635]"
                    style={{ left: `${(CENTER.x / W) * 100}%`, top: `${((CENTER.y + 38) / H) * 100}%` }}
                >
                    {centerLabel}
                </span>

                {/* Botones accesibles sobre cada nodo (44 px de área táctil) + nombre visible */}
                {nodes.map((p) => {
                    const l = LAYOUT[p.id];
                    const on = active === p.id;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            aria-expanded={on}
                            aria-controls={panelId}
                            // Clic/toque selecciona (no alterna: el foco del toque ya no lo cierra al instante).
                            onClick={() => setActive(p.id)}
                            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(p.id)}
                            // Foco solo cuando viene del teclado.
                            onFocus={(e) => e.currentTarget.matches(':focus-visible') && setActive(p.id)}
                            className={cn(
                                'group absolute flex h-11 min-w-11 -translate-y-1/2 items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]',
                                // El círculo de 44 px queda centrado en el nodo; la etiqueta va hacia el interior del lienzo.
                                l.side === 'left' ? '-translate-x-[22px] flex-row' : '-translate-x-[calc(100%-22px)] flex-row-reverse',
                            )}
                            style={{ left: `${(l.x / W) * 100}%`, top: `${(l.y / H) * 100}%` }}
                        >
                            <span aria-hidden="true" className="h-11 w-11 shrink-0" />
                            <span
                                className={cn(
                                    'whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors sm:px-2.5 sm:py-1 sm:text-[11px] md:text-xs',
                                    on ? 'border-[#a3e635] bg-[#a3e635] text-[#050505]' : 'border-white/10 bg-[#050505]/80 text-white/80 group-hover:border-[#a3e635]/60',
                                    l.side === 'left' ? '-ml-1' : '-mr-1',
                                )}
                            >
                                {p.title}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Panel de detalle (altura reservada: cambia por interacción, sin CLS) */}
            <div id={panelId} aria-live="polite" className="mt-3 min-h-[88px] rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
                {current ? (
                    <div className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-4">
                        <div className="min-w-0">
                            <p className="text-base font-bold text-white">
                                {current.title} <span className="font-normal text-white/60">· {current.location}</span>
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.15em] text-[#a3e635]">{current.category}</p>
                            <p className="mt-1 text-sm text-white/70">{current.tagline}</p>
                        </div>
                        <Link
                            href="/#portfolio"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:border-[#a3e635] hover:text-[#a3e635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                        >
                            {cta}
                            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                ) : (
                    <p className="flex h-full min-h-[56px] items-center text-sm text-white/60">{hint}</p>
                )}
            </div>
        </figure>
    );
}

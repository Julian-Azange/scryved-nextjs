'use client';

import type { CSSProperties } from 'react';
import { SCENE_EASE_VARS, usePlayback } from '../usePlayback';
import { CheckBadge, DrawPath, LIME, STROKE_SOFT, STROKE_STRONG, SURFACE, Sparkle, cx, loopClass, pieceClass, rootClass } from '../pieces';
import { INTENT_CSS, INTENT_STYLE_ID, intent as s, sketchPath } from './intentScene.css';

/**
 * "De la intención al producto" (hero de /about), lienzo 400 × 300. La línea de tiempo está en
 * intentScene.css.ts. Corre solo en pantalla y con la pestaña visible; con el cursor sobre el
 * hero (`data-scene-hover`) se acelera 1,6× sin saltos; con reduced motion queda el fotograma
 * final (la interfaz terminada con su check).
 */

const SCENE_T = '10s';
const W = 0.9;
const LEFT: CSSProperties = { transformOrigin: 'left center' };

/** Pieza en bucle con la línea de tiempo de la escena. */
const loop = (...cls: (string | false | undefined)[]) => cx(pieceClass, loopClass, ...cls);
/** Desfase dentro del ciclo (fracción de --scene-t). */
const lag = (o: number, extra?: CSSProperties) => ({ '--o': o, ...extra }) as CSSProperties;
const lagged = (...cls: string[]) => loop(s.o, ...cls);

const GRID_X = [104, 152, 200, 248, 296];
const GRID_Y = [92, 134, 176, 218];

const WIRE = [
    { x: 68, y: 60, w: 264, h: 20, r: 4 }, // barra de navegación
    { x: 68, y: 90, w: 150, h: 74, r: 6 }, // titular
    { x: 228, y: 90, w: 104, h: 74, r: 6 }, // imagen
    { x: 68, y: 174, w: 82, h: 48, r: 6 }, // tarjetas
    { x: 159, y: 174, w: 82, h: 48, r: 6 },
    { x: 250, y: 174, w: 82, h: 48, r: 6 },
    { x: 68, y: 232, w: 78, h: 18, r: 9 }, // botón
];

const rectPath = ({ x, y, w, h, r }: (typeof WIRE)[number]) =>
    `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

export default function IntentScene({ className = '' }: { className?: string }) {
    const { rootProps } = usePlayback({ hoverRate: 1.6 });

    return (
        <div {...rootProps} aria-hidden="true" className={cx(rootClass, className)} style={{ ...SCENE_EASE_VARS, '--scene-t': SCENE_T } as CSSProperties}>
            {/* CSS de la escena: viaja en este chunk diferido (no bloquea el primer render) */}
            <style href={INTENT_STYLE_ID} precedence="tech">
                {INTENT_CSS}
            </style>
            <svg viewBox="0 0 400 300" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={W}>
                <g className={loop(s.build)}>
                    {/* Retícula: el lienzo y sus guías se trazan en línea recta */}
                    <DrawPath anim={lagged(s.grid)} style={lag(0)} d="M56 50 H344 V260 H56 Z" stroke={STROKE_SOFT} />
                    {GRID_X.map((x, i) => (
                        <DrawPath key={`x${x}`} anim={lagged(s.grid)} style={lag(0.012 * (i + 1))} d={`M${x} 50 V260`} stroke="rgba(255,255,255,0.05)" />
                    ))}
                    {GRID_Y.map((y, i) => (
                        <DrawPath key={`y${y}`} anim={lagged(s.grid)} style={lag(0.012 * (i + 2))} d={`M56 ${y} H344`} stroke="rgba(255,255,255,0.05)" />
                    ))}

                    {/* Wireframe */}
                    {WIRE.map((r, i) => (
                        <g key={i}>
                            <rect className={lagged(s.fill)} style={lag(0.012 * i)} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.r} fill={i === 2 ? 'rgba(163,230,53,0.07)' : SURFACE} stroke="none" />
                            <DrawPath anim={lagged(s.wire)} style={lag(0.015 * i)} d={rectPath(r)} stroke={STROKE_STRONG} />
                        </g>
                    ))}

                    {/* Navegación: logo lima y enlaces */}
                    <circle className={lagged(s.pop)} style={lag(0)} cx="80" cy="70" r="4" fill={LIME} stroke="none" />
                    <rect className={lagged(s.write)} style={lag(0.01, LEFT)} x="92" y="68.5" width="30" height="3" rx="1.5" fill="rgba(255,255,255,0.45)" stroke="none" />
                    {[250, 275, 300].map((x, i) => (
                        <rect key={x} className={lagged(s.write)} style={lag(0.01 + i * 0.008, LEFT)} x={x} y="68.5" width="18" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" stroke="none" />
                    ))}

                    {/* Titular: dos líneas (la segunda lima, como los titulares del sitio) y texto */}
                    <rect className={lagged(s.write)} style={lag(0.02, LEFT)} x="80" y="102" width="104" height="8" rx="2" fill="rgba(255,255,255,0.85)" stroke="none" />
                    <rect className={lagged(s.write)} style={lag(0.03, LEFT)} x="80" y="115" width="80" height="8" rx="2" fill={LIME} stroke="none" />
                    <rect className={lagged(s.write)} style={lag(0.04, LEFT)} x="80" y="133" width="122" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" stroke="none" />
                    <rect className={lagged(s.write)} style={lag(0.045, LEFT)} x="80" y="141" width="98" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" stroke="none" />
                    <rect className={lagged(s.write)} style={lag(0.05, LEFT)} x="80" y="149" width="60" height="3" rx="1.5" fill="rgba(255,255,255,0.3)" stroke="none" />

                    {/* Imagen: sol y montañas */}
                    <circle className={lagged(s.pop)} style={lag(0.03)} cx="308" cy="110" r="7" fill="rgba(163,230,53,0.55)" stroke="none" />
                    <DrawPath anim={lagged(s.chart)} style={lag(0)} d="M236 156 L262 128 L280 144 L296 124 L324 156" stroke={LIME} strokeWidth={1.2} />

                    {/* Tarjetas: ícono y dos líneas; la tercera con una gráfica lima */}
                    {[68, 159].map((x, i) => (
                        <g key={x}>
                            <circle className={lagged(s.pop)} style={lag(0.05 + i * 0.02)} cx={x + 13} cy="188" r="5" stroke={LIME} strokeWidth={1.1} fill="rgba(163,230,53,0.12)" />
                            <rect className={lagged(s.write)} style={lag(0.06 + i * 0.02, LEFT)} x={x + 10} y="201" width="54" height="3" rx="1.5" fill="rgba(255,255,255,0.4)" stroke="none" />
                            <rect className={lagged(s.write)} style={lag(0.065 + i * 0.02, LEFT)} x={x + 10} y="209" width="36" height="3" rx="1.5" fill="rgba(255,255,255,0.25)" stroke="none" />
                        </g>
                    ))}
                    <DrawPath anim={lagged(s.chart)} style={lag(0.03)} d="M260 212 L274 202 L286 206 L300 192 L322 184" stroke={LIME} strokeWidth={1.2} />
                    <rect className={lagged(s.write)} style={lag(0.09, LEFT)} x="260" y="184" width="26" height="3" rx="1.5" fill="rgba(255,255,255,0.4)" stroke="none" />

                    {/* Botón "Publicar": se llena de lima al pulsarlo */}
                    <rect className={loop(s.cta)} style={LEFT} x="68" y="232" width="78" height="18" rx="9" fill={LIME} stroke="none" />
                    <rect className={loop(s.ctaText)} x="84" y="239.5" width="46" height="3" rx="1.5" fill="#050505" stroke="none" />
                    <circle className={loop(s.ripple)} cx="120" cy="241" r="10" stroke={LIME} strokeWidth={1.1} />

                    {/* Cierre: check y destellos */}
                    <CheckBadge x={320} y={241} r={9} ringAnim={loop(s.checkRing)} checkAnim={loop(s.check)} />
                    {[
                        { x: 340, y: 222, size: 4, o: 0 },
                        { x: 298, y: 258, size: 3, o: 0.02 },
                        { x: 344, y: 256, size: 3.5, o: 0.035 },
                    ].map((p) => (
                        <Sparkle key={`${p.x}-${p.y}`} x={p.x} y={p.y} size={p.size} anim={lagged(s.spark)} style={lag(p.o)} />
                    ))}

                    {/* Cursor */}
                    <g className={loop(s.cursor)}>
                        <path transform="translate(120 241)" d="M0 0 L0 13 L3.5 9.6 L6.3 15.2 L8.6 14.1 L5.9 8.6 L10.5 8.6 Z" fill="#f4f4f2" stroke="#050505" strokeWidth={0.8} />
                    </g>
                </g>

                {/* La intención: trazo a mano alzada y la plumilla que lo dibuja */}
                <DrawPath anim={loop(s.sketch)} d={sketchPath()} stroke="rgba(255,255,255,0.75)" strokeWidth={1.8} />
                <g className={loop(s.penPath)}>
                    <g className={loop(s.pen)}>
                        <g transform="rotate(-28)">
                            <path d="M0 0 L-2.6 -7 L2.6 -7 Z" fill={LIME} stroke="none" />
                            <rect x="-2.6" y="-22" width="5.2" height="15" rx="1.2" fill={SURFACE} stroke={LIME} strokeWidth={1} />
                        </g>
                    </g>
                </g>
            </svg>
        </div>
    );
}

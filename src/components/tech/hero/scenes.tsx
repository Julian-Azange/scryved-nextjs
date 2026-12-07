import type { CSSProperties, ReactNode } from 'react';
import { seq } from '../sequence.css';
import { heroScenes as hero } from './heroScenes.css';
import { CheckBadge, DrawPath, LIME, Particle, STROKE, STROKE_SOFT, STROKE_STRONG, SURFACE, Sparkle, cx, onceClass, pieceClass } from '../pieces';

/**
 * Seis escenas del Hero, una por línea de servicio, en un lienzo de 320 × 160.
 * Las esquinas superiores quedan libres para la etiqueta y los indicadores del carrusel.
 * `compact` (móvil) quita elementos secundarios.
 */

export type SceneProps = { compact?: boolean };

/** Clases: secuencias compartidas + las propias de las escenas del Hero. */
const s = { ...seq, ...hero };

/** Pieza animada de una sola pasada. */
const a = (...cls: (string | false | undefined)[]) => cx(pieceClass, onceClass, ...cls);
/** Pieza que empieza en la fracción `d` de la escena. */
const at = (...cls: (string | false | undefined)[]) => cx(pieceClass, onceClass, s.at, ...cls);
const d = (v: number, extra?: CSSProperties) => ({ '--d': v, ...extra }) as CSSProperties;
const LEFT: CSSProperties = { transformOrigin: 'left center' };
const BOTTOM: CSSProperties = { transformOrigin: 'center bottom' };

const W = 0.9;

function Svg({ children }: { children: ReactNode }) {
    return (
        <svg viewBox="0 0 320 160" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth={W}>
            {children}
        </svg>
    );
}

function Cursor({ x, y }: { x: number; y: number }) {
    return (
        <path
            transform={`translate(${x} ${y})`}
            d="M0 0 L0 11 L3 8.2 L5.4 13 L7.4 12 L5.1 7.3 L9 7.3 Z"
            fill="#f4f4f2"
            stroke="#050505"
            strokeWidth={0.8}
        />
    );
}

function Lock({ x, y, color }: { x: number; y: number; color: string }) {
    return (
        <g stroke={color} strokeWidth={0.9}>
            <rect x={x - 2.5} y={y - 0.5} width={5} height={4} rx={1} fill={color === LIME ? 'rgba(163,230,53,0.25)' : 'none'} />
            <path d={`M${x - 1.5} ${y - 0.5} V${y - 2} A1.5 1.5 0 0 1 ${x + 1.5} ${y - 2} V${y - 0.5}`} />
        </g>
    );
}

/* ═══ 1. Desarrollo web: el sitio se arma, se publica y queda con candado ═══ */
export function WebScene({ compact }: SceneProps) {
    const lines = compact ? [44, 30, 38] : [44, 30, 52, 24, 40, 34];
    const cards = compact ? [28, 100] : [28, 88, 148];
    return (
        <Svg>
            {/* Navegador */}
            <rect x="20" y="28" width="196" height="112" rx="6" fill={SURFACE} stroke={STROKE} />
            <path d="M20 41 H216" stroke={STROKE_SOFT} />
            {[28, 34, 40].map((x) => (
                <circle key={x} cx={x} cy="34.5" r="1.5" fill="rgba(255,255,255,0.18)" stroke="none" />
            ))}
            <rect x="58" y="31" width="120" height="7" rx="3.5" fill="rgba(255,255,255,0.04)" stroke={STROKE_SOFT} strokeWidth={0.6} />
            <path d="M72 34.5 H124" stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} />
            <g className={at(s.fadeOut)} style={d(0.74)}>
                <Lock x={65} y={34.5} color="rgba(255,255,255,0.35)" />
            </g>
            <g className={at(s.fadeIn)} style={d(0.74)}>
                <rect x="58" y="31" width="120" height="7" rx="3.5" stroke="rgba(163,230,53,0.55)" strokeWidth={0.6} />
                <Lock x={65} y={34.5} color={LIME} />
            </g>

            {/* Bloques del wireframe que caen en su lugar */}
            <g className={at(s.drop)} style={d(0.06)}>
                <rect x="28" y="47" width="180" height="7" rx="2" fill="rgba(255,255,255,0.04)" stroke={STROKE_SOFT} />
                <circle cx="33" cy="50.5" r="1.6" fill={LIME} stroke="none" />
                <path d="M160 50.5 H172 M178 50.5 H190 M196 50.5 H202" stroke="rgba(255,255,255,0.25)" />
            </g>
            <g className={at(s.drop)} style={d(0.12)}>
                <rect x="28" y="59" width={compact ? 180 : 108} height="35" rx="3" fill="rgba(255,255,255,0.03)" stroke={STROKE_SOFT} />
                <path d="M35 68 H96 M35 75 H80" stroke="rgba(255,255,255,0.55)" strokeWidth={2.2} />
                <rect x="35" y="82" width="26" height="6" rx="3" fill="rgba(163,230,53,0.7)" stroke="none" />
            </g>
            {!compact && (
                <g className={at(s.drop)} style={d(0.18)}>
                    <rect x="142" y="59" width="66" height="35" rx="3" fill="rgba(255,255,255,0.03)" stroke={STROKE_SOFT} />
                    <path d="M146 90 L162 74 L174 84 L182 77 L204 90" stroke={STROKE_STRONG} />
                    <circle cx="194" cy="68" r="3.5" stroke="rgba(163,230,53,0.6)" />
                </g>
            )}
            {cards.map((x, i) => (
                <g key={x} className={at(s.drop)} style={d(0.24 + i * 0.05)}>
                    <rect x={x} y="100" width={compact ? 64 : 56} height="32" rx="3" fill="rgba(255,255,255,0.03)" stroke={STROKE_SOFT} />
                    <rect x={x + 5} y="105" width="10" height="10" rx="2" stroke="rgba(163,230,53,0.5)" />
                    <path d={`M${x + 5} 121 H${x + 40} M${x + 5} 126 H${x + 28}`} stroke="rgba(255,255,255,0.22)" />
                </g>
            ))}

            {/* Editor de código: las líneas se escriben */}
            <rect x="228" y="28" width="76" height="112" rx="6" fill={SURFACE} stroke={STROKE} />
            <path d="M228 41 H304" stroke={STROKE_SOFT} />
            <path d="M235 34.5 H247" stroke="rgba(163,230,53,0.6)" strokeWidth={1.4} />
            {lines.map((w, i) => (
                <rect
                    key={i}
                    className={at(s.write)}
                    style={d(0.08 + i * 0.06, LEFT)}
                    x={236 + (i % 3 === 1 ? 6 : 0)}
                    y={48 + i * 10}
                    width={w - (i % 3 === 1 ? 6 : 0)}
                    height="3"
                    rx="1.5"
                    fill={i % 3 === 0 ? 'rgba(163,230,53,0.7)' : 'rgba(255,255,255,0.3)'}
                    stroke="none"
                />
            ))}

            {/* Botón "Publicar": el cursor hace clic, se llena y se publica */}
            <rect x="236" y="118" width="60" height="14" rx="4" stroke="rgba(163,230,53,0.6)" />
            <path d="M262 128.5 V121.5 M259 124.5 L262 121.5 L265 124.5 M270 125 H286" stroke="rgba(255,255,255,0.55)" />
            <g className={at(s.fadeIn)} style={d(0.66)}>
                <rect x="236" y="118" width="60" height="14" rx="4" fill={LIME} stroke="none" />
                <path d="M262 128.5 V121.5 M259 124.5 L262 121.5 L265 124.5 M270 125 H286" stroke="#050505" strokeWidth={1.2} />
            </g>
            <circle className={at(s.ripple)} style={d(0.65)} cx="268" cy="126" r="7" stroke={LIME} />
            <g className={a(s.webCursor)}>
                <Cursor x={268} y={126} />
            </g>
            <Sparkle x={186} y={30} anim={cx(onceClass, s.at, s.spark)} style={d(0.78)} />
            <Sparkle x={52} y={28} size={3} anim={cx(onceClass, s.at, s.spark)} style={d(0.82)} />
        </Svg>
    );
}

/* ═══ 2. Apps móviles: tarjetas que se deslizan, notificación y toque ═══ */
export function MobileScene({ compact }: SceneProps) {
    return (
        <Svg>
            <defs>
                <clipPath id="sc-mob-screen">
                    <rect x="128" y="24" width="64" height="120" rx="8" />
                </clipPath>
            </defs>
            {/* Teléfono */}
            <rect x="124" y="20" width="72" height="128" rx="11" fill={SURFACE} stroke={STROKE_STRONG} />
            <rect x="128" y="24" width="64" height="120" rx="8" fill="#0c0d0b" stroke={STROKE_SOFT} />
            <g clipPath="url(#sc-mob-screen)">
                <path d="M134 40 H160" stroke="rgba(255,255,255,0.55)" strokeWidth={2} />
                <circle cx="184" cy="40" r="3" stroke={STROKE_STRONG} />
                {[50, 76, 102].map((y, i) => (
                    <g key={y} className={at(s.slide)} style={d(0.08 + i * 0.07)}>
                        <rect x="134" y={y} width="52" height="22" rx="4" fill="rgba(255,255,255,0.04)" stroke={STROKE_SOFT} />
                        <rect x="139" y={y + 5} width="11" height="11" rx="3" fill={i === 1 ? 'rgba(163,230,53,0.25)' : 'rgba(255,255,255,0.06)'} stroke="none" />
                        <path d={`M154 ${y + 8} H180 M154 ${y + 14} H172`} stroke="rgba(255,255,255,0.28)" />
                    </g>
                ))}
                {/* La tarjeta tocada queda resaltada */}
                <rect className={at(s.fadeIn)} style={d(0.64)} x="134" y="76" width="52" height="22" rx="4" stroke={LIME} />
                {/* Notificación que llega desde arriba */}
                <g className={at(s.drop)} style={d(0.42)}>
                    <rect x="131" y="27" width="58" height="15" rx="4" fill="#1a1b18" stroke="rgba(163,230,53,0.55)" />
                    <circle cx="138" cy="34.5" r="2.5" fill={LIME} stroke="none" />
                    <path d="M144 32.5 H176 M144 37 H166" stroke="rgba(255,255,255,0.45)" />
                </g>
                {[146, 160, 174].map((x) => (
                    <circle key={x} cx={x} cy="136" r="1.6" fill="rgba(255,255,255,0.25)" stroke="none" />
                ))}
            </g>
            <rect x="150" y="26.5" width="20" height="3.5" rx="1.75" fill="#050505" stroke="none" />
            {/* Toque con onda */}
            <circle className={at(s.ripple)} style={d(0.6)} cx="160" cy="87" r="7" stroke={LIME} />
            <circle className={a(s.tapFinger)} cx="160" cy="87" r="5" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.6)" />

            {/* Anillo de progreso */}
            <g>
                <circle cx="252" cy="62" r="16" stroke={STROKE_SOFT} strokeWidth={3} />
                <DrawPath
                    anim={a(s.ring)}
                    style={{ strokeDashoffset: 0.25 }}
                    d="M252 46 A16 16 0 1 1 251.99 46"
                    stroke={LIME}
                    strokeWidth={3}
                />
                <circle cx="252" cy="62" r="3" fill={LIME} stroke="none" />
            </g>
            {!compact && (
                <>
                    {/* Interruptor que se enciende */}
                    <rect x="36" y="48" width="68" height="20" rx="10" fill={SURFACE} stroke={STROKE} />
                    <path d="M46 58 H70" stroke="rgba(255,255,255,0.3)" />
                    <rect x="80" y="54" width="16" height="8" rx="4" fill="rgba(255,255,255,0.08)" stroke={STROKE_SOFT} />
                    <rect className={at(s.fadeIn)} style={d(0.72)} x="80" y="54" width="16" height="8" rx="4" fill="rgba(163,230,53,0.55)" stroke="none" />
                    <circle className={a(s.knob)} cx="92" cy="58" r="3" fill="#f4f4f2" stroke="none" />
                    {/* Mini gráfica */}
                    <rect x="36" y="88" width="68" height="34" rx="6" fill={SURFACE} stroke={STROKE} />
                    {[44, 54, 64, 74, 84, 94].map((x, i) => (
                        <rect key={x} className={at(s.grow)} style={d(0.2 + i * 0.04, BOTTOM)} x={x - 2.5} y={114 - [8, 14, 10, 18, 13, 20][i]} width="5" height={[8, 14, 10, 18, 13, 20][i]} rx="1.5" fill={i === 5 ? LIME : 'rgba(255,255,255,0.22)'} stroke="none" />
                    ))}
                    {/* Mensaje entrante */}
                    <g className={at(s.slide)} style={d(0.5)}>
                        <rect x="220" y="96" width="76" height="24" rx="8" fill={SURFACE} stroke="rgba(163,230,53,0.4)" />
                        <circle cx="232" cy="108" r="4" fill="rgba(163,230,53,0.3)" stroke={LIME} />
                        <path d="M242 104 H284 M242 112 H270" stroke="rgba(255,255,255,0.35)" />
                    </g>
                </>
            )}
        </Svg>
    );
}

/* ═══ 3. Plataformas SaaS: gráficas que crecen, contador, filas y sincronización ═══ */
const DIGITS = [2, 4, 8];
const BARS = [18, 26, 22, 32, 28, 38];

export function SaasScene({ compact }: SceneProps) {
    return (
        <Svg>
            <defs>
                <clipPath id="sc-saas-digits">
                    <rect x="70" y="44.5" width="30" height="10.5" />
                </clipPath>
                <linearGradient id="sc-saas-area" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor={LIME} stopOpacity="0.22" />
                    <stop offset="1" stopColor={LIME} stopOpacity="0" />
                </linearGradient>
            </defs>
            <rect x="20" y="26" width="280" height="116" rx="6" fill={SURFACE} stroke={STROKE} />
            {/* Barra lateral */}
            <path d="M58 26 V142" stroke={STROKE_SOFT} />
            <circle cx="31" cy="36" r="3" fill={LIME} stroke="none" />
            {[48, 60, 72, 84].map((y, i) => (
                <rect key={y} x="27" y={y} width="23" height="5" rx="2.5" fill={i === 0 ? 'rgba(163,230,53,0.45)' : 'rgba(255,255,255,0.1)'} stroke="none" />
            ))}
            {/* Sincronización con la nube */}
            <path d="M31 131 H47 A4 4 0 0 0 47 123 A6 6 0 0 0 36 121 A4.5 4.5 0 0 0 31 131 Z" stroke={STROKE_STRONG} />
            <g className={a(s.sync)}>
                <circle cx="39.5" cy="126.5" r="3.6" fill="transparent" stroke="none" />
                <path d="M36.5 125 A3 3 0 0 1 42 124.6 M42.5 128 A3 3 0 0 1 37 128.4" stroke="rgba(255,255,255,0.55)" strokeWidth={0.8} />
            </g>
            <circle className={at(s.popIn)} style={d(0.7)} cx="50" cy="120" r="2.4" fill={LIME} stroke="none" />

            {/* KPI */}
            {(compact ? [66, 144] : [66, 144, 222]).map((x) => (
                <rect key={x} x={x} y="34" width="70" height="24" rx="4" fill="rgba(255,255,255,0.03)" stroke={STROKE_SOFT} />
            ))}
            <path d="M72 39 H96" stroke="rgba(255,255,255,0.2)" />
            {/* Contador que sube (columnas de dígitos que ruedan) */}
            <g clipPath="url(#sc-saas-digits)">
                {DIGITS.map((n, col) => (
                    <g key={col} className={a(s.roll)} style={{ transform: `translateY(${-n * 11}px)`, '--to': `${-n * 11}px` } as CSSProperties}>
                        {Array.from({ length: 10 }, (_, k) => (
                            <text key={k} x={72 + col * 8} y={53 + k * 11} fontSize="11" fontFamily="var(--font-geist-mono), monospace" fill="rgba(255,255,255,0.88)" stroke="none">
                                {k}
                            </text>
                        ))}
                    </g>
                ))}
            </g>
            <path d="M118 52 L122 46 L126 52" stroke={LIME} />
            <path d="M150 39 H172" stroke="rgba(255,255,255,0.2)" />
            <rect x="150" y="47" width="58" height="4" rx="2" fill="rgba(255,255,255,0.08)" stroke="none" />
            <rect className={at(s.write)} style={d(0.2, LEFT)} x="150" y="47" width="40" height="4" rx="2" fill="rgba(163,230,53,0.7)" stroke="none" />
            {!compact && (
                <>
                    <path d="M228 39 H250" stroke="rgba(255,255,255,0.2)" />
                    {[0, 1, 2, 3, 4].map((i) => (
                        <circle key={i} className={at(s.popIn)} style={d(0.26 + i * 0.04)} cx={232 + i * 9} cy="49" r="2.4" fill={i < 4 ? 'rgba(163,230,53,0.7)' : 'rgba(255,255,255,0.15)'} stroke="none" />
                    ))}
                </>
            )}

            {/* Barras que crecen */}
            <path d="M66 106 H176" stroke={STROKE_SOFT} />
            {BARS.map((h, i) => (
                <rect key={i} className={at(s.grow)} style={d(0.08 + i * 0.04, BOTTOM)} x={72 + i * 17} y={106 - h} width="9" height={h} rx="2" fill={i === BARS.length - 1 ? LIME : 'rgba(255,255,255,0.2)'} stroke="none" />
            ))}
            {/* Línea que se dibuja */}
            <path d="M184 106 H294" stroke={STROKE_SOFT} />
            <path className={at(s.fadeIn)} style={d(0.32)} d="M186 98 L204 92 L222 95 L240 82 L258 86 L276 72 L292 66 V106 H186 Z" fill="url(#sc-saas-area)" stroke="none" />
            <DrawPath anim={at(s.draw)} style={d(0.12)} d="M186 98 L204 92 L222 95 L240 82 L258 86 L276 72 L292 66" stroke={LIME} strokeWidth={1.3} />
            <circle className={at(s.popIn)} style={d(0.4)} cx="292" cy="66" r="2.6" fill={LIME} stroke="none" />

            {/* Filas que se agregan */}
            {!compact &&
                [113, 122, 131].map((y, i) => (
                    <g key={y} className={at(s.rise)} style={d(0.46 + i * 0.07)}>
                        <circle cx="70" cy={y + 2.5} r="2" fill="rgba(255,255,255,0.25)" stroke="none" />
                        <path d={`M78 ${y + 2.5} H140 M160 ${y + 2.5} H204`} stroke="rgba(255,255,255,0.22)" />
                        <rect x="262" y={y} width="28" height="5" rx="2.5" fill="rgba(163,230,53,0.3)" stroke="none" />
                    </g>
                ))}
        </Svg>
    );
}

/* ═══ 4. Diseño UI/UX: arrastrar a la grilla, guías, paleta y del boceto al diseño final ═══ */
export function DesignScene({ compact }: SceneProps) {
    return (
        <Svg>
            <defs>
                <linearGradient id="sc-ds-img" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor={LIME} stopOpacity="0.35" />
                    <stop offset="1" stopColor={LIME} stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id="sc-ds-scan" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor={LIME} stopOpacity="0" />
                    <stop offset="1" stopColor={LIME} stopOpacity="0.25" />
                </linearGradient>
                <clipPath id="sc-ds-board">
                    <rect x="96" y="26" width="150" height="114" rx="4" />
                </clipPath>
            </defs>
            {/* Panel de componentes y paleta */}
            <rect x="20" y="26" width="64" height="114" rx="6" fill={SURFACE} stroke={STROKE} />
            <path d="M28 34 H52" stroke="rgba(255,255,255,0.3)" />
            <rect x="28" y="42" width="48" height="14" rx="2.5" stroke={STROKE_STRONG} strokeDasharray="2 2" />
            <rect x="28" y="62" width="30" height="8" rx="4" stroke={STROKE_STRONG} />
            <circle cx="33" cy="82" r="5" stroke={STROKE_STRONG} />
            <path d="M42 82 H70" stroke="rgba(255,255,255,0.2)" />
            {['#3a3a36', '#5f5f5a', 'rgba(255,255,255,0.85)'].map((c, i) => (
                <circle key={c} cx={32 + i * 12} cy="126" r="4" fill={c} stroke="none" />
            ))}
            <circle className={at(s.pulseOnce)} style={d(0.6)} cx="68" cy="126" r="4" fill={LIME} stroke="none" />
            <circle className={at(s.ripple)} style={d(0.6)} cx="68" cy="126" r="5" stroke={LIME} />

            {/* Mesa de trabajo con columnas */}
            <rect x="96" y="26" width="150" height="114" rx="4" fill="#0c0d0b" stroke={STROKE} />
            {Array.from({ length: 6 }, (_, i) => (
                <rect key={i} x={102 + i * 23.5} y="30" width="18" height="106" fill="rgba(163,230,53,0.035)" stroke="none" />
            ))}

            {/* Diseño final (estado base) */}
            <g className={at(s.fadeIn)} style={d(0.72)}>
                <rect x="104" y="33" width="134" height="9" rx="2" fill="rgba(255,255,255,0.06)" stroke="none" />
                <circle cx="110" cy="37.5" r="2" fill={LIME} stroke="none" />
                <path d="M104 52 H170" stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
                <path d="M104 61 H150" stroke={LIME} strokeWidth={4} />
                <rect x="184" y="48" width="54" height="34" rx="3" fill="url(#sc-ds-img)" stroke="rgba(163,230,53,0.35)" />
                <path d="M188 78 L202 66 L212 74 L220 68 L234 78" stroke="rgba(163,230,53,0.7)" />
                <rect x="104" y="90" width="62" height="38" rx="3" fill={SURFACE} stroke="rgba(163,230,53,0.45)" />
                <rect x="110" y="96" width="9" height="9" rx="2" fill="rgba(163,230,53,0.4)" stroke="none" />
                <path d="M110 112 H150 M110 119 H138" stroke="rgba(255,255,255,0.35)" />
                <rect x="176" y="96" width="40" height="10" rx="5" fill={LIME} stroke="none" />
            </g>

            {/* Boceto (wireframe): se arma y se apaga cuando pasa el barrido */}
            <g className={a(s.wireLayer)}>
                <rect x="104" y="33" width="134" height="9" rx="2" stroke={STROKE_STRONG} strokeDasharray="2 2" />
                <path d="M104 52 H170 M104 61 H150" stroke="rgba(255,255,255,0.25)" strokeWidth={4} />
                <rect x="184" y="48" width="54" height="34" rx="3" stroke={STROKE_STRONG} strokeDasharray="2 2" />
                <path d="M184 48 L238 82 M238 48 L184 82" stroke={STROKE_SOFT} />
                <g className={a(s.drag)}>
                    <rect x="104" y="90" width="62" height="38" rx="3" fill="#0c0d0b" stroke="rgba(255,255,255,0.4)" strokeDasharray="2 2" />
                    <path d="M110 112 H150 M110 119 H138" stroke="rgba(255,255,255,0.22)" />
                    <Cursor x={150} y={118} />
                </g>
                <g className={at(s.drop)} style={d(0.48)}>
                    <rect x="176" y="96" width="40" height="10" rx="5" stroke="rgba(255,255,255,0.4)" strokeDasharray="2 2" />
                </g>
            </g>

            {/* Guías de alineación */}
            <g className={a(s.guide)} stroke="rgba(163,230,53,0.75)" strokeWidth={0.7} strokeDasharray="3 2">
                <path d="M96 90 H246" />
                <path d="M104 26 V140" />
                <path d="M166 84 V134" />
            </g>

            {/* Barrido que aplica el diseño final */}
            <g clipPath="url(#sc-ds-board)">
                <g className={a(s.scan)}>
                    <rect x="72" y="26" width="24" height="114" fill="url(#sc-ds-scan)" stroke="none" />
                    <path d="M96 26 V140" stroke={LIME} />
                </g>
            </g>

            {!compact && (
                <>
                    {/* Inspector */}
                    <rect x="256" y="26" width="48" height="114" rx="6" fill={SURFACE} stroke={STROKE} />
                    <path d="M263 36 H290 M263 50 H296 M263 58 H284" stroke="rgba(255,255,255,0.22)" />
                    <rect x="263" y="70" width="12" height="12" rx="2.5" fill="rgba(255,255,255,0.1)" stroke={STROKE_SOFT} />
                    <rect className={at(s.fadeIn)} style={d(0.64)} x="263" y="70" width="12" height="12" rx="2.5" fill={LIME} stroke="none" />
                    <path d="M280 76 H296" stroke="rgba(255,255,255,0.22)" />
                    <path d="M263 96 H271 M263 100 H275 M263 104 H269 M281 96 V104 M285 98 V104 M289 94 V104" stroke={STROKE_STRONG} />
                </>
            )}
        </Svg>
    );
}

/* ═══ 5. Infraestructura y despliegue: código → contenedor → servidor, en línea ═══ */
export function DeployScene({ compact }: SceneProps) {
    const units = compact ? [40, 70, 100] : [36, 61, 86, 111];
    return (
        <Svg>
            {/* Código */}
            <path d="M20 51 A5 5 0 0 1 25 46 H54 L66 58 V109 A5 5 0 0 1 61 114 H25 A5 5 0 0 1 20 109 Z" fill={SURFACE} stroke={STROKE} />
            <path d="M54 46 V58 H66" stroke={STROKE_SOFT} />
            {!compact && <path d="M28 56 H46 M28 63 H40" stroke="rgba(255,255,255,0.25)" />}
            <path d="M34 80 L28 86 L34 92 M52 80 L58 86 L52 92 M46 77 L40 95" stroke="rgba(163,230,53,0.75)" strokeWidth={1.2} />

            {/* Recorrido */}
            <DrawPath anim={at(s.draw)} style={d(0)} d="M70 80 H128 M180 80 H232" stroke="rgba(255,255,255,0.2)" />

            {/* Contenedor */}
            <rect x="130" y="58" width="48" height="44" rx="5" fill={SURFACE} stroke={STROKE_STRONG} />
            <path d="M136 69 H172 M136 80 H172 M136 91 H172" stroke={STROKE_SOFT} />
            <rect className={at(s.fadeIn)} style={d(0.34)} x="130" y="58" width="48" height="44" rx="5" stroke={LIME} />

            {/* Paquetes que viajan */}
            <rect className={at(s.packet)} style={d(0.1, { '--to': '56px' } as CSSProperties)} x="66" y="77" width="6" height="6" rx="1.5" fill={LIME} stroke="none" />
            <g className={at(s.packet)} style={d(0.4, { '--to': '50px' } as CSSProperties)}>
                <rect x="178" y="75" width="10" height="10" rx="2" fill="rgba(163,230,53,0.9)" stroke="none" />
                <path d="M180.5 78.5 H185.5 M180.5 81.5 H185.5" stroke="#050505" strokeWidth={0.8} />
            </g>

            {/* Rack con luces */}
            <rect x="236" y="28" width="62" height="112" rx="5" fill={SURFACE} stroke={STROKE} />
            {units.map((y, i) => (
                <g key={y}>
                    <rect x="242" y={y} width="50" height="20" rx="3" stroke={STROKE_SOFT} />
                    <path d={`M248 ${y + 7} H268 M248 ${y + 13} H262`} stroke="rgba(255,255,255,0.16)" />
                    <circle className={at(s.blink)} style={d(0.62 + i * 0.04)} cx="280" cy={y + 10} r="1.8" fill={LIME} stroke="none" />
                    <circle className={at(s.blink)} style={d(0.64 + i * 0.04)} cx="286" cy={y + 10} r="1.8" fill={i % 2 ? 'rgba(255,255,255,0.45)' : LIME} stroke="none" />
                </g>
            ))}

            {/* Barra de despliegue */}
            <rect x="84" y="116" width="136" height="4" rx="2" fill="rgba(255,255,255,0.08)" stroke="none" />
            <rect className={a(s.progress)} style={LEFT} x="84" y="116" width="136" height="4" rx="2" fill={LIME} stroke="none" />
            {/* --d se hereda: el anillo y el check empiezan al 74 % */}
            <g style={d(0.74)}>
                <CheckBadge x={232} y={118} r={6} ringAnim={cx(onceClass, s.at, s.popIn)} checkAnim={cx(onceClass, s.at, s.draw)} strokeWidth={1.3} />
            </g>

            {/* Pulso "en línea" */}
            <circle className={a(s.pulse)} cx="267" cy="22" r="5" stroke={LIME} />
            <circle className={at(s.popIn)} style={d(0.72)} cx="267" cy="22" r="2.6" fill={LIME} stroke="none" />
        </Svg>
    );
}

/* ═══ 6. Soporte y mantenimiento: versión compacta de la limpieza de hardware ═══ */
const SUPPORT_DUST = [
    { x: 104, y: 40, r: 1.5, dx: 30, dy: -10 },
    { x: 112, y: 112, r: 2, dx: 34, dy: 8 },
    { x: 124, y: 70, r: 1.2, dx: 36, dy: -6 },
    { x: 134, y: 96, r: 1.8, dx: 40, dy: 10 },
    { x: 142, y: 62, r: 1.1, dx: 38, dy: -12 },
    { x: 150, y: 88, r: 2.1, dx: 42, dy: 4 },
    { x: 160, y: 104, r: 1.3, dx: 36, dy: 10 },
    { x: 166, y: 70, r: 1.6, dx: 40, dy: -8 },
    { x: 182, y: 48, r: 1.2, dx: 30, dy: -10 },
    { x: 196, y: 118, r: 1.7, dx: 28, dy: 8 },
    { x: 206, y: 80, r: 1.1, dx: 24, dy: -4 },
    { x: 214, y: 128, r: 1.4, dx: 22, dy: 6 },
];
const SUPPORT_BLADES = Array.from({ length: 7 }, (_, i) => (i * 360) / 7);

export function SupportScene({ compact }: SceneProps) {
    const dust = compact ? SUPPORT_DUST.filter((_, i) => i % 3 !== 2) : SUPPORT_DUST;
    // El frente de aire recorre de x≈60 a x≈236 entre el 13 % y el 40 % de la escena.
    const dustAt = (x: number) => 0.13 + ((x - 60) / 176) * 0.27;
    return (
        <Svg>
            <defs>
                <clipPath id="sc-sp-board">
                    <rect x="96" y="26" width="128" height="112" rx="8" />
                </clipPath>
                <linearGradient id="sc-sp-sweep" x1="0" x2="1" y1="0" y2="0">
                    <stop offset="0" stopColor={LIME} stopOpacity="0" />
                    <stop offset="0.5" stopColor={LIME} stopOpacity="0.28" />
                    <stop offset="1" stopColor={LIME} stopOpacity="0" />
                </linearGradient>
            </defs>
            {/* Placa */}
            <rect x="96" y="26" width="128" height="112" rx="8" fill="#0c0d0b" stroke="rgba(255,255,255,0.14)" />
            <g className={at(s.fadeIn)} style={d(0.62)} stroke={LIME} strokeWidth={0.8} opacity={0.6}>
                <path d="M104 50 H114 V60 M104 116 H116 L120 112 M146 112 V128 H170 M184 40 H190 V32" />
            </g>
            {[202, 210].map((x) => (
                <rect key={x} x={x} y="40" width="5" height="70" rx="1.5" stroke="rgba(255,255,255,0.2)" strokeWidth={0.8} />
            ))}
            <rect x="118" y="54" width="56" height="56" rx="6" fill={SURFACE} stroke="rgba(255,255,255,0.24)" />
            <circle cx="146" cy="82" r="24" fill="#0d0e0c" stroke="rgba(255,255,255,0.2)" />
            <g transform="translate(146 82)">
                <g className={a(s.fan)}>
                    <circle r="22" fill="transparent" stroke="none" />
                    {SUPPORT_BLADES.map((deg) => (
                        <path key={deg} transform={`rotate(${deg}) scale(0.85)`} d="M-3 -7 C-6 -14 -2 -24 6 -25 C9 -18 7 -11 3 -7 Z" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.32)" strokeWidth={0.9} />
                    ))}
                </g>
                <circle r="6" fill="#1a1b18" stroke="rgba(255,255,255,0.25)" strokeWidth={0.8} />
                <circle r="1.8" fill={LIME} stroke="none" />
            </g>

            {/* Polvo */}
            {dust.map((p, i) => (
                <Particle
                    key={`${p.x}-${p.y}`}
                    x={p.x}
                    y={p.y}
                    r={p.r}
                    fill={i % 2 ? '#8b8b85' : '#5f5f5a'}
                    anim={cx(onceClass, s.at, s.dust)}
                    style={d(dustAt(p.x), { '--dx': `${p.dx}px`, '--dy': `${p.dy}px` } as CSSProperties)}
                />
            ))}

            {/* Aire comprimido */}
            <g className={a(s.nozzle)}>
                <rect x="44" y="78" width="14" height="8" rx="2" fill="#1a1b18" stroke="rgba(163,230,53,0.55)" strokeWidth={0.8} />
                <path d="M58 82 H63" stroke="rgba(163,230,53,0.7)" strokeWidth={1.4} />
            </g>
            <g className={a(s.wind)}>
                {[46, 62, 78, 94, 110, 124].slice(0, compact ? 4 : 6).map((y, i) => (
                    <path key={y} className={s.windLine} d={`M${62 + (i % 3) * -6} ${y} H${84 + (i % 2) * 6}`} stroke={i % 2 ? 'rgba(255,255,255,0.45)' : 'rgba(163,230,53,0.75)'} strokeWidth={1.1} />
                ))}
            </g>
            <g clipPath="url(#sc-sp-board)">
                <g className={a(s.sweep)}>
                    <rect x="54" y="20" width="40" height="124" fill="url(#sc-sp-sweep)" stroke="none" transform="skewX(-14)" />
                </g>
            </g>

            {/* Estado: check y temperatura */}
            <g style={d(0.62)}>
                <CheckBadge x={268} y={66} r={11} ringAnim={cx(onceClass, s.at, s.popIn)} checkAnim={cx(onceClass, s.at, s.draw)} strokeWidth={1.8} />
            </g>
            <g stroke="rgba(255,255,255,0.4)" strokeWidth={0.9}>
                <path d="M244 98 V105" />
                <circle cx="244" cy="107.5" r="2.2" />
            </g>
            <rect x="251" y="104" width="50" height="4" rx="2" fill="rgba(255,255,255,0.08)" stroke="none" />
            <rect className={at(s.fadeOut)} style={d(0.6, LEFT)} x="251" y="104" width="45" height="4" rx="2" fill="#f59e0b" stroke="none" />
            <rect className={at(s.fadeIn)} style={d(0.62, LEFT)} x="251" y="104" width="16" height="4" rx="2" fill={LIME} stroke="none" />

            <Sparkle x={110} y={36} anim={cx(onceClass, s.at, s.spark)} style={d(0.7)} />
            <Sparkle x={220} y={44} size={3} anim={cx(onceClass, s.at, s.spark)} style={d(0.75)} />
            <Sparkle x={196} y={130} anim={cx(onceClass, s.at, s.spark)} style={d(0.8)} />
        </Svg>
    );
}

export const SCENES = [WebScene, MobileScene, SaasScene, DesignScene, DeployScene, SupportScene];

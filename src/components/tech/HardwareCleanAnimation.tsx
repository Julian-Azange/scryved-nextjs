'use client';

import type { CSSProperties } from 'react';
import styles from './HardwareCleanAnimation.module.css';
import { CheckBadge, DrawPath, LIME, Particle, Sparkle, cx, loopClass, pieceClass, rootClass } from './pieces';
import { SCENE_EASE_VARS, usePlayback } from './usePlayback';

/**
 * Ilustración decorativa del servicio técnico: vista superior de una placa con procesador,
 * disipador y ventilador. Un bucle de 7 s muestra polvo → aire comprimido → cambio de pasta
 * térmica → equipo limpio (ventilador rápido, barrido de luz, check y temperatura que baja).
 *
 * La secuencia vive en keyframes CSS (HardwareCleanAnimation.module.css). La pausa fuera de
 * pantalla / pestaña oculta, el fotograma fijo con reduced motion y la aceleración al pasar el
 * cursor (ancestro con `data-scene-hover`) vienen de la base compartida (usePlayback + base.module.css).
 */

/** Polvo: posición, radio, tono y hacia dónde sale disparado. La salida se retrasa según x
 *  para que cada partícula salga cuando pasa el frente de aire (de izquierda a derecha). */
const DUST: { x: number; y: number; r: number; light?: boolean; dx: number; dy: number }[] = [
    { x: 24, y: 30, r: 1.6, dx: 34, dy: -12 },
    { x: 36, y: 100, r: 2.1, light: true, dx: 40, dy: 8 },
    { x: 22, y: 138, r: 1.2, dx: 30, dy: 10 },
    { x: 48, y: 44, r: 1.1, light: true, dx: 44, dy: -6 },
    { x: 54, y: 70, r: 2.2, dx: 46, dy: -14 },
    { x: 60, y: 96, r: 1.5, light: true, dx: 42, dy: 12 },
    { x: 66, y: 62, r: 1.0, dx: 38, dy: -4 },
    { x: 74, y: 104, r: 1.8, dx: 48, dy: 6 },
    { x: 82, y: 70, r: 1.3, light: true, dx: 40, dy: -10 },
    { x: 86, y: 92, r: 2.0, dx: 44, dy: 9 },
    { x: 70, y: 82, r: 1.2, light: true, dx: 46, dy: -2 },
    { x: 94, y: 56, r: 1.1, dx: 36, dy: -12 },
    { x: 98, y: 124, r: 1.7, light: true, dx: 34, dy: 10 },
    { x: 112, y: 36, r: 1.4, dx: 30, dy: -8 },
    { x: 116, y: 96, r: 1.0, light: true, dx: 28, dy: 4 },
    { x: 130, y: 64, r: 1.6, dx: 22, dy: -6 },
    { x: 46, y: 132, r: 1.3, dx: 40, dy: 12 },
    { x: 138, y: 128, r: 1.2, light: true, dx: 18, dy: 8 },
];

/** El frente de aire recorre 150 unidades en el 16 % de 7 s (≈ 1,12 s). */
const dustDelay = (x: number) => `${(((x - 10) / 150) * 1.12).toFixed(2)}s`;

const WIND = [
    { y: 34, x: -8, len: 18 },
    { y: 52, x: 0, len: 26 },
    { y: 70, x: -12, len: 20 },
    { y: 86, x: 2, len: 28 },
    { y: 104, x: -6, len: 22 },
    { y: 122, x: -2, len: 26 },
    { y: 140, x: -10, len: 16 },
];

const SPARKS = [
    { x: 30, y: 44, delay: '0s' },
    { x: 112, y: 30, delay: '0.25s' },
    { x: 96, y: 134, delay: '0.5s' },
    { x: 26, y: 118, delay: '0.7s' },
];

const BLADES = Array.from({ length: 7 }, (_, i) => (i * 360) / 7);

export default function HardwareCleanAnimation({ className = '', hoverRate = 1.6 }: { className?: string; hoverRate?: number }) {
    const { rootProps } = usePlayback({ hoverRate });
    const loop = (cls: string) => cx(pieceClass, loopClass, cls);

    return (
        <div {...rootProps} aria-hidden="true" className={cx(rootClass, className)} style={{ ...SCENE_EASE_VARS, '--scene-t': '7s' } as CSSProperties}>
            <svg viewBox="0 0 160 180" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <defs>
                    <clipPath id="hw-board-clip">
                        <rect x="8" y="8" width="144" height="164" rx="10" />
                    </clipPath>
                    <linearGradient id="hw-sweep-grad" x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0" stopColor={LIME} stopOpacity="0" />
                        <stop offset="0.5" stopColor={LIME} stopOpacity="0.28" />
                        <stop offset="1" stopColor={LIME} stopOpacity="0" />
                    </linearGradient>
                </defs>

                {/* Placa */}
                <rect x="8" y="8" width="144" height="164" rx="10" fill="#0c0d0b" stroke="rgba(255,255,255,0.14)" />
                {[[18, 18], [142, 18], [18, 162], [142, 162]].map(([x, y]) => (
                    <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
                ))}

                {/* Pistas: se encienden cuando el equipo queda limpio */}
                <g className={loop(styles.traces)} stroke={LIME} strokeWidth="0.8">
                    <path d="M20 40 H34 V50" />
                    <path d="M20 116 H32 L38 110" />
                    <path d="M106 42 H114 V24" />
                    <path d="M106 120 H114 L118 124 V138" />
                    <path d="M72 120 V136 H98" />
                    <path d="M48 120 V140" />
                </g>

                {/* Fases de potencia, memoria y condensadores */}
                {[48, 58, 68, 78, 88].map((x) => (
                    <rect key={x} x={x} y="22" width="7" height="6" rx="1" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
                ))}
                {[122, 132].map((x) => (
                    <g key={x} stroke="rgba(255,255,255,0.2)" strokeWidth="0.8">
                        <rect x={x} y="34" width="6" height="84" rx="1.5" />
                        <path d={`M${x} 92 H${x + 6}`} />
                    </g>
                ))}
                {[60, 72, 84].map((y) => (
                    <g key={y} stroke="rgba(255,255,255,0.22)" strokeWidth="0.8">
                        <circle cx="26" cy={y} r="3.4" />
                        <path d={`M24 ${y} H28`} />
                    </g>
                ))}

                {/* Zócalo y procesador */}
                <rect x="42" y="52" width="60" height="60" rx="4" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" strokeDasharray="2 2" />
                <rect x="50" y="60" width="44" height="44" rx="4" fill="#151613" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />

                {/* Pasta vieja, reseca */}
                <g className={loop(styles.oldPaste)}>
                    <path d="M64 74 C68 69 78 70 80 75 C84 79 82 88 77 89 C71 93 62 89 63 83 C61 80 62 77 64 74 Z" fill="#5d5d58" />
                    <path d="M66 78 L71 81 L69 85 M76 76 L74 80 L79 83" stroke="#3a3a36" strokeWidth="0.9" />
                </g>

                {/* Pasta nueva: X lima que se dibuja */}
                <DrawPath anim={cx(loopClass, styles.newPaste)} d="M64 74 L80 90 M80 74 L64 90" stroke={LIME} strokeWidth="3" />

                {/* Guía del lugar del disipador mientras está levantado */}
                <rect className={loop(styles.ghost)} x="38" y="48" width="68" height="68" rx="7" stroke="rgba(163,230,53,0.4)" strokeWidth="0.8" strokeDasharray="3 3" />

                {/* Disipador + ventilador */}
                <g className={loop(styles.heatsink)}>
                    <rect x="38" y="48" width="68" height="68" rx="7" fill="#10110f" stroke="rgba(255,255,255,0.24)" />
                    <g stroke="rgba(255,255,255,0.1)" strokeWidth="0.8">
                        {[44, 50, 56, 62, 82, 88, 94, 100].map((x) => (
                            <path key={x} d={`M${x} 51 V113`} />
                        ))}
                    </g>
                    <circle cx="72" cy="82" r="29" fill="#0d0e0c" stroke="rgba(255,255,255,0.2)" />
                    {[[44, 54], [100, 54], [44, 110], [100, 110]].map(([x, y]) => (
                        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="rgba(255,255,255,0.22)" />
                    ))}
                    <g transform="translate(72 82)">
                        <g className={loop(styles.fan)}>
                            {/* Círculo invisible: centra la caja del grupo en el eje del ventilador */}
                            <circle r="26" fill="transparent" />
                            {BLADES.map((deg) => (
                                <path
                                    key={deg}
                                    transform={`rotate(${deg})`}
                                    d="M-3 -7 C-6 -14 -2 -24 6 -25 C9 -18 7 -11 3 -7 Z"
                                    fill="rgba(255,255,255,0.07)"
                                    stroke="rgba(255,255,255,0.32)"
                                    strokeWidth="0.8"
                                />
                            ))}
                        </g>
                        <circle r="7" fill="#1a1b18" stroke="rgba(255,255,255,0.25)" strokeWidth="0.8" />
                        <circle r="2" fill={LIME} />
                    </g>
                </g>

                {/* Polvo */}
                {DUST.map((d) => (
                    <Particle
                        key={`${d.x}-${d.y}`}
                        x={d.x}
                        y={d.y}
                        r={d.r}
                        fill={d.light ? '#8b8b85' : '#5f5f5a'}
                        anim={cx(loopClass, styles.dustFly)}
                        drift={styles.dustDrift}
                        style={{ animationDelay: dustDelay(d.x), '--dx': `${d.dx}px`, '--dy': `${d.dy}px` } as CSSProperties}
                        driftStyle={{ '--rx': `${((d.x % 5) - 2) * 0.6}px`, '--ry': `${((d.y % 3) - 1) * 0.8}px`, animationDelay: `-${(d.y % 7) * 0.4}s` } as CSSProperties}
                    />
                ))}

                {/* Aire comprimido: boquilla fija a la izquierda y un frente de líneas que barre */}
                <g className={loop(styles.nozzle)}>
                    <rect x="1" y="78" width="12" height="8" rx="2" fill="#1a1b18" stroke="rgba(163,230,53,0.55)" strokeWidth="0.8" />
                    <path d="M13 82 H18" stroke="rgba(163,230,53,0.7)" strokeWidth="1.4" />
                </g>
                <g clipPath="url(#hw-board-clip)">
                    <g className={loop(styles.wind)}>
                        {WIND.map((w, i) => (
                            <path
                                key={w.y}
                                className={styles.windLine}
                                d={`M${w.x} ${w.y} H${w.x + w.len}`}
                                stroke={i % 2 ? 'rgba(255,255,255,0.45)' : 'rgba(163,230,53,0.75)'}
                                strokeWidth="1.1"
                            />
                        ))}
                    </g>

                    {/* Barrido de luz al terminar */}
                    <g className={loop(styles.sweep)}>
                        <rect x="-44" y="0" width="40" height="180" fill="url(#hw-sweep-grad)" transform="skewX(-14)" />
                    </g>
                </g>

                {/* Destellos */}
                {SPARKS.map((s) => (
                    <Sparkle key={`${s.x}-${s.y}`} x={s.x} y={s.y} anim={cx(loopClass, styles.spark)} style={{ animationDelay: s.delay }} />
                ))}

                {/* Temperatura: barra ámbar larga → barra lima corta (sin cifras) */}
                <g stroke="rgba(255,255,255,0.4)" strokeWidth="0.9">
                    <path d="M19 150 V157" />
                    <circle cx="19" cy="159.5" r="2.2" />
                </g>
                <rect x="26" y="155" width="84" height="4" rx="2" fill="rgba(255,255,255,0.08)" />
                <rect className={loop(styles.barHot)} style={{ transformOrigin: 'left center' }} x="26" y="155" width="84" height="4" rx="2" fill="#f59e0b" />
                <rect className={loop(styles.barCool)} style={{ transformOrigin: 'left center' }} x="26" y="155" width="84" height="4" rx="2" fill={LIME} />

                {/* Check */}
                <CheckBadge x={134} y={157} ringAnim={cx(loopClass, styles.checkRing)} checkAnim={cx(loopClass, styles.check)} />
            </svg>
        </div>
    );
}

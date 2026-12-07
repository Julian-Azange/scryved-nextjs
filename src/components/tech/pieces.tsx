import type { CSSProperties, SVGProps } from 'react';
import base from './base.module.css';

/**
 * Piezas SVG comunes de las escenas. Cada una recibe la clase de animación de su escena
 * (`anim`); sin ella se queda en su estado base (el fotograma representativo).
 */

export const LIME = '#a3e635';
export const STROKE = 'rgba(255,255,255,0.22)';
export const STROKE_SOFT = 'rgba(255,255,255,0.12)';
export const STROKE_STRONG = 'rgba(255,255,255,0.32)';
export const SURFACE = '#10110f';

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/** Trazo que se dibuja (stroke-dashoffset 1 → 0 en los keyframes de la escena). */
export function DrawPath({ anim, className, ...props }: SVGProps<SVGPathElement> & { anim?: string }) {
    return <path pathLength={1} className={cx(base.draw, anim, className)} {...props} />;
}

/** Partícula: el grupo externo lleva la animación de la escena, el círculo una deriva opcional. */
export function Particle({
    x,
    y,
    r,
    fill = '#5f5f5a',
    anim,
    drift,
    style,
    driftStyle,
}: {
    x: number;
    y: number;
    r: number;
    fill?: string;
    anim?: string;
    drift?: string;
    style?: CSSProperties;
    driftStyle?: CSSProperties;
}) {
    return (
        <g className={cx(base.piece, anim)} style={style}>
            <circle className={cx(drift && base.piece, drift)} cx={x} cy={y} r={r} fill={fill} style={driftStyle} />
        </g>
    );
}

/** Destello de cuatro puntas centrado en (x, y). */
export function Sparkle({ x, y, size = 4, anim, style, fill = LIME }: { x: number; y: number; size?: number; anim?: string; style?: CSSProperties; fill?: string }) {
    const s = size;
    const k = s / 4;
    return (
        <g transform={`translate(${x} ${y})`}>
            <path
                className={cx(base.piece, anim)}
                style={style}
                d={`M0 ${-s} L${k} ${-k} L${s} 0 L${k} ${k} L0 ${s} L${-k} ${k} L${-s} 0 L${-k} ${-k} Z`}
                fill={fill}
            />
        </g>
    );
}

/** Insignia con check: anillo (anim del grupo) y trazo que se dibuja (anim del check). */
export function CheckBadge({ x, y, r = 7.5, ringAnim, checkAnim, strokeWidth = 1.6 }: { x: number; y: number; r?: number; ringAnim?: string; checkAnim?: string; strokeWidth?: number }) {
    const s = r / 7.5;
    return (
        <g className={cx(base.piece, ringAnim)}>
            <circle cx={x} cy={y} r={r} fill="rgba(163,230,53,0.1)" stroke={LIME} strokeWidth={1} />
            <DrawPath
                anim={checkAnim}
                d={`M${x - 3.5 * s} ${y + 0.2 * s} L${x - 1 * s} ${y + 2.6 * s} L${x + 3.6 * s} ${y - 2.4 * s}`}
                stroke={LIME}
                strokeWidth={strokeWidth}
            />
        </g>
    );
}

/** Clases de la base para usar en las escenas. */
export const pieceClass = base.piece;
export const loopClass = base.loop;
export const onceClass = base.once;
export const rootClass = base.root;
export { cx };

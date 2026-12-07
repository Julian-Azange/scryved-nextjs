import type { CSSProperties, ReactNode } from 'react';

/**
 * Marco de escena: panel redondeado con borde tenue, cuadrícula sutil y brillo lima detrás.
 * Sin hooks ni estado: se puede pintar desde el servidor para reservar el espacio de una escena
 * que se carga después (sin CLS).
 */
export default function SceneFrame({
    children,
    className = '',
    glow = '50% 48%',
    glowOpacity = 0.14,
    grid = 14,
    style,
}: {
    children?: ReactNode;
    className?: string;
    /** Posición del brillo lima (CSS background-position). */
    glow?: string;
    glowOpacity?: number;
    /** Tamaño de celda de la cuadrícula en px (0 = sin cuadrícula). */
    grid?: number;
    style?: CSSProperties;
}) {
    return (
        <div className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080907] ${className}`} style={style}>
            {grid > 0 && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
                        backgroundSize: `${grid}px ${grid}px`,
                    }}
                />
            )}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: `radial-gradient(circle at ${glow}, rgba(163,230,53,${glowOpacity}), transparent 65%)` }}
            />
            {children}
        </div>
    );
}

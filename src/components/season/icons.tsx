/** Íconos propios de la temporada (trazo con currentColor). */

/** Copo de seis brazos. */
export function FlakeIcon({ className, strokeWidth = 1.3, style }: { className?: string; strokeWidth?: number; style?: React.CSSProperties }) {
    const arm = 'M0 -10V10M-2.6 -7.4L0 -5L2.6 -7.4M-2.6 7.4L0 5L2.6 7.4';
    return (
        <svg viewBox="-12 -12 24 24" className={className} style={style} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            {[0, 60, 120].map((r) => (
                <path key={r} d={arm} transform={r ? `rotate(${r})` : undefined} />
            ))}
        </svg>
    );
}

/** Destello de cuatro puntas (relleno). */
export function StarIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true" focusable="false">
            <path d="M0 -12C1 -3 3 -1 12 0C3 1 1 3 0 12C-1 3 -3 1 -12 0C-3 -1 -1 -3 0 -12Z" fill="currentColor" />
        </svg>
    );
}

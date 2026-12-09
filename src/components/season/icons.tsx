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

/**
 * Tres diseños de cristal de seis brazos con ramitas (un brazo repetido cada 60°), para que los
 * copos no se vean todos iguales. Lienzo -12…12; el trazo se mantiene fino en todos los tamaños.
 */
export const ARMS = [
    // Dendrita clásica: dos pares de ramitas
    'M0 0V-10M0 -6.2L-2.9 -8.7M0 -6.2L2.9 -8.7M0 -3.3L-1.9 -5M0 -3.3L1.9 -5',
    // Placa: hexágono en el centro y una horquilla en la punta
    'M0 -2.7V-10M0 -7.4L-2.3 -9.4M0 -7.4L2.3 -9.4M0 -4.8L-1.3 -5.9M0 -4.8L1.3 -5.9',
    // Helecho: tres pares de ramitas que se acortan hacia la punta
    'M0 0V-10.4M0 -2.6L-2.3 -4.3M0 -2.6L2.3 -4.3M0 -5.1L-2.7 -7.3M0 -5.1L2.7 -7.3M0 -7.7L-1.8 -9.2M0 -7.7L1.8 -9.2',
];
export const flakeSvg = (design: number, stroke = 1.15) =>
    `<svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    [0, 60, 120, 180, 240, 300].map((r) => `<path d="${ARMS[design]}" transform="rotate(${r})"/>`).join('') +
    (design === 1 ? '<path d="M0-2.7L2.34-1.35V1.35L0 2.7L-2.34 1.35V-1.35Z"/>' : '<circle r="1.1" fill="currentColor" stroke="none"/>') +
    '</svg>';

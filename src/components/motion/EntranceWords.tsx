import { Fragment } from 'react';
import { cn } from '@/src/lib/utils';

/**
 * Titular de primera pantalla con entrada por CSS ([data-hero-word], reglas en motion/intro.ts y
 * keyframes en globals.css). A diferencia de RevealText, las palabras salen del servidor ya
 * pintadas (solo se desplazan dentro de su máscara, sin opacidad): no retrasan el LCP.
 * La entrada la activa el loader al abrir la cortina (o el script inline en visitas repetidas);
 * con reduced motion no se anima. Sirve en componentes de servidor y de cliente.
 */
export default function EntranceWords({
    text,
    className,
    pieceClassName,
    offset = 0,
}: {
    text: string;
    className?: string;
    /** Clases de cada palabra (p. ej. .text-lime-gradient-display: el degradado va en la hoja animada). */
    pieceClassName?: string;
    /** Índice de la primera palabra (escalonado continuo entre líneas). */
    offset?: number;
}) {
    const words = text.split(' ');
    return (
        <span className={className}>
            {words.map((w, i) => (
                <Fragment key={i}>
                    <span className="reveal-mask">
                        <span data-hero-word={offset + i} className={cn('inline-block', pieceClassName)}>
                            {w}
                        </span>
                    </span>
                    {i < words.length - 1 ? ' ' : null}
                </Fragment>
            ))}
        </span>
    );
}

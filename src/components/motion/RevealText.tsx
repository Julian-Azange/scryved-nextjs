'use client';

import { motion, type Variants } from 'framer-motion';
import { cn } from '@/src/lib/utils';
import { DURATION, EASE_OUT, STAGGER, VIEWPORT } from './constants';
import { useMotionProfile } from './useMotionProfile';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface RevealTextProps {
    text: string;
    as?: Tag;
    className?: string;
    /** Clases de cada palabra/letra (p. ej. el degradado: background-clip debe ir en la hoja animada). */
    pieceClassName?: string;
    by?: 'word' | 'char';
    delay?: number;
    stagger?: number;
    /** Control externo (p. ej. el Hero espera al loader). Si se omite, se dispara al entrar en pantalla. */
    show?: boolean;
}

/**
 * Texto que sube desde una máscara, pieza por pieza, con un leve desenfoque.
 * - La máscara (.reveal-mask) amplía su caja para no cortar cursivas, tildes ni leading < 1.
 * - Móvil: más corto y sin desenfoque. Reduced motion: visible desde el primer pintado (CSS [data-motion]).
 * - Por palabras el DOM conserva el texto con espacios (lectores de pantalla y SEO lo leen normal).
 */
export default function RevealText({
    text,
    as = 'span',
    className,
    pieceClassName,
    by = 'word',
    delay = 0,
    stagger,
    show,
}: RevealTextProps) {
    const { mobile } = useMotionProfile();
    const Component = motion[as];

    const pieces = by === 'word' ? text.split(' ') : Array.from(text);
    const step = stagger ?? (by === 'word' ? STAGGER.words : STAGGER.letters);

    const container: Variants = {
        hidden: {},
        visible: { transition: { staggerChildren: step, delayChildren: delay } },
    };
    const piece: Variants = {
        hidden: { y: '110%', opacity: 0, filter: mobile ? 'blur(0px)' : 'blur(8px)' },
        visible: {
            y: '0%',
            opacity: 1,
            filter: 'blur(0px)',
            transition: { duration: mobile ? DURATION.mobile : DURATION.slow, ease: EASE_OUT },
        },
    };

    const trigger =
        show === undefined
            ? { initial: 'hidden', whileInView: 'visible', viewport: VIEWPORT }
            : { initial: 'hidden', animate: show ? 'visible' : 'hidden' };

    return (
        <Component
            className={className}
            variants={container}
            {...trigger}
            {...(by === 'char' ? { 'aria-label': text } : {})}
        >
            {pieces.map((p, i) => (
                <span key={i} aria-hidden={by === 'char' ? true : undefined}>
                    <span className="reveal-mask">
                        <motion.span data-motion className={cn('inline-block', pieceClassName)} variants={piece}>
                            {p === ' ' ? ' ' : p}
                        </motion.span>
                    </span>
                    {by === 'word' && i < pieces.length - 1 ? ' ' : null}
                </span>
            ))}
        </Component>
    );
}

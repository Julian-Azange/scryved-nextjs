'use client';

import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/src/lib/utils';

/**
 * Bloque expandible accesible ("Leer nuestra historia", "Ver más").
 * Botón con aria-expanded/aria-controls; el contenido está siempre en el DOM (SEO, buscar en la
 * página) y se oculta con `hidden`. Sin animar alto (nada de layout): aparece con un fundido.
 */
export default function Disclosure({
    openLabel,
    closeLabel,
    children,
    className,
    buttonClassName,
    preview,
}: {
    openLabel: string;
    closeLabel: string;
    children: React.ReactNode;
    className?: string;
    buttonClassName?: string;
    /** Contenido visible cuando está cerrado (p. ej. el texto recortado a 2 líneas). Se oculta al abrir. */
    preview?: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const id = useId();

    return (
        <div className={className}>
            {preview && !open ? preview : null}
            <div id={id} hidden={!open} className="motion-safe:animate-[disclosure-in_0.45s_cubic-bezier(0.16,1,0.3,1)]">
                {children}
            </div>
            <button
                type="button"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => setOpen((v) => !v)}
                className={cn(
                    'mt-4 inline-flex items-center gap-2 rounded-full text-sm font-semibold text-[#a3e635] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]',
                    buttonClassName,
                )}
            >
                {open ? closeLabel : openLabel}
                <ChevronDown aria-hidden="true" className={cn('h-4 w-4 transition-transform duration-300', open && 'rotate-180')} />
            </button>
        </div>
    );
}

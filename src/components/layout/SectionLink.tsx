'use client';

import type { ComponentProps, MouseEvent } from 'react';
import { Link, usePathname } from '@/src/i18n/routing';
import { scrollToSection, sectionIdFromHref } from '@/src/lib/scrollToSection';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & {
    /** Ancla de la portada, p. ej. "/#pricing". */
    href: `/#${string}`;
    /** Se llama antes de desplazar o navegar (p. ej. para cerrar el menú móvil). */
    onNavigate?: () => void;
    /** Espera antes de desplazar en la portada (ms): deja que el menú móvil termine de cerrarse. */
    scrollDelay?: number;
};

/**
 * Enlace a una sección de la portada.
 * - En la portada: desplaza con scrollToSection (Lenis + offset del Navbar) y actualiza el hash.
 * - En otra página: navega a la portada en el idioma actual (/#id o /en#id); al llegar,
 *   HashScroll espera a que termine la intro y hace el desplazamiento.
 */
export default function SectionLink({ href, onNavigate, scrollDelay = 0, onClick, ...rest }: Props) {
    const pathname = usePathname();
    const id = sectionIdFromHref(href);

    const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        onNavigate?.();
        if (pathname !== '/' || !id || !document.getElementById(id)) return; // navegación normal
        e.preventDefault();
        if (scrollDelay > 0) window.setTimeout(() => scrollToSection(id), scrollDelay);
        else scrollToSection(id);
    };

    return <Link href={href} onClick={handleClick} {...rest} />;
}

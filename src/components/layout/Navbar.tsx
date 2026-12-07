'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link, usePathname } from '@/src/i18n/routing';
import SectionLink from './SectionLink';
import LanguageToggle from '../ui/LanguageToggle';
import { cn } from '@/src/lib/utils';
import QuoteButton from '../ui/QuoteButton';
import MobileMenu, { type MenuItem } from './MobileMenu';

const RollingText = ({ text }: { text: string }) => {
    return (
        <motion.div
            initial="initial"
            whileHover="hover"
            className="relative overflow-hidden flex h-[1.2em] leading-[1.2em]"
        >
            <motion.div
                variants={{
                    initial: { y: 0 },
                    hover: { y: "-100%" },
                }}
                transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
                className="flex flex-col"
            >
                <span>{text}</span>
                <span className="text-lime-gradient text-[#a3e635] font-bold">{text}</span>
            </motion.div>
        </motion.div>
    );
};

type NavHref = `/#${string}` | '/about';

/** Secciones de la portada que tienen enlace en el menú (para marcar la que está en pantalla). */
const SPY_IDS = ['home', 'services', 'portfolio', 'pricing', 'contact'];

/** Sección de la portada en pantalla: la última cuyo inicio ya pasó el 35 % de la ventana. */
function sectionInView() {
    const probe = window.innerHeight * 0.35;
    let current: string | null = null;
    for (const id of SPY_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= probe) current = id;
    }
    return current;
}

/** Ancla de la portada → SectionLink; otra ruta (/about) → Link normal que cierra el menú. */
function NavLink({ href, onNavigate, scrollDelay, className, children }: {
    href: NavHref;
    onNavigate: () => void;
    scrollDelay?: number;
    className: string;
    children: React.ReactNode;
}) {
    if (href.startsWith('/#')) {
        return (
            <SectionLink href={href as `/#${string}`} onNavigate={onNavigate} scrollDelay={scrollDelay} className={className}>
                {children}
            </SectionLink>
        );
    }
    return (
        <Link href={href} onClick={onNavigate} className={className}>
            {children}
        </Link>
    );
}

const Navbar = () => {
    const t = useTranslations('Navbar');
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState<string | null>(null);
    const pathname = usePathname();
    const toggleRef = useRef<HTMLButtonElement>(null);
    const menuId = useId();

    // Cerrar devuelve el foco al botón del menú. Estable: el menú lo usa en su efecto.
    const closeMenu = useCallback(() => {
        setIsOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
    }, []);
    const toggleMenu = () => {
        if (isOpen) return closeMenu();
        // La sección activa se calcula al abrir: con el menú abierto el fondo no se desplaza.
        setActiveSection(pathname === '/' ? sectionInView() : null);
        setIsOpen(true);
    };

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        handleScroll(); // Ejecutar en el montaje inicial para prevenir el bug de transparencia
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navItems: { id: string; name: string; number: string; href: NavHref }[] = [
        { id: 'nav-home', name: t('home'), number: '01', href: '/#home' },
        { id: 'nav-services', name: t('services'), number: '02', href: '/#services' },
        { id: 'nav-portfolio', name: t('portfolio') || 'Proyectos', number: '03', href: '/#portfolio' },
        { id: 'nav-pricing', name: t('pricing') || 'Planes', number: '04', href: '/#pricing' },
        { id: 'nav-contact', name: t('contact') || 'Contacto', number: '05', href: '/#contact' },
        { id: 'nav-about', name: t('about'), number: '06', href: '/about' },
    ];
    // En el menú móvil también está /team (página propia del equipo).
    const mobileItems: MenuItem[] = [...navItems, { id: 'nav-team', name: t('team'), number: '07', href: '/team' }];

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                // Padding constante: al compactarse con el scroll solo cambian fondo y un transform del contenido
                // (antes se animaba el padding, lo que movía el layout y sumaba CLS en todas las páginas).
                className={cn(
                    "fixed w-full z-50 py-4 transition-[background-color,box-shadow,border-color] duration-500 text-white",
                    !isOpen && scrolled
                        ? 'bg-[#050505]/40 backdrop-blur-xl shadow-2xl border-b border-white/5'
                        : 'bg-transparent border-b border-transparent'
                )}
            >
                {/* Mismos paddings y max-width que el Hero */}
                <div
                    className={cn(
                        "w-full relative flex justify-between items-center px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28 mx-auto max-w-[1920px] transition-transform duration-500",
                        isOpen || !scrolled ? 'translate-y-2 md:translate-y-4' : 'translate-y-0'
                    )}
                >

                    {/* LOGO */}
                    <Link href="/" className="relative z-50 flex items-center">
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="relative w-32 h-8 md:w-36 md:h-10 hidden md:block transition-all duration-500"
                            style={{ filter: 'brightness(0) invert(1)' }}
                        >
                            <Image 
                                src="/assets/logos/LOGO.png"
                                alt="Scryved Logo"
                                fill
                                sizes="160px"
                                className="object-contain object-left"
                            />
                        </motion.div>
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="relative w-8 h-8 md:hidden transition-all duration-500"
                            style={{ filter: 'brightness(0) invert(1)' }}
                        >
                            <Image 
                                src="/assets/logos/ICONO.png"
                                alt="Scryved Icon"
                                fill
                                sizes="32px"
                                className="object-contain object-left"
                            />
                        </motion.div>
                    </Link>

                    {/* DESKTOP MENU */}
                    <div className="hidden lg:flex items-center justify-center absolute left-1/2 -translate-x-1/2">
                        <ul className="flex items-center gap-8 xl:gap-10">
                            {navItems.map((item) => (
                                <li key={item.id}>
                                    <NavLink
                                        href={item.href}
                                        onNavigate={closeMenu}
                                        className="relative flex items-start gap-1 text-[13px] md:text-sm font-medium transition-colors tracking-tight text-white/80 hover:text-white"
                                    >
                                        <RollingText text={item.name} />
                                        <span className="text-[9px] font-mono mt-0.5 text-white/40">{item.number}</span>
                                    </NavLink>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* DESKTOP ACTIONS */}
                    <div className="hidden lg:flex items-center gap-5">
                        <LanguageToggle />
                        
                        <QuoteButton />
                    </div>

                    {/* MOBILE TOGGLE BUTTON */}
                    <div className="lg:hidden flex items-center gap-3 z-50">
                        {/* Con el menú abierto el idioma se elige dentro del panel */}
                        <div className={cn('transition-opacity duration-300', isOpen ? 'invisible opacity-0' : 'opacity-100')}>
                            <LanguageToggle />
                        </div>

                        {/* Hamburguesa → X: las líneas de los extremos se cruzan y la del medio (lima) se recoge */}
                        <button
                            ref={toggleRef}
                            type="button"
                            onClick={toggleMenu}
                            aria-expanded={isOpen}
                            aria-controls={menuId}
                            aria-label={t(isOpen ? 'menu_close' : 'menu_open')}
                            className="relative -mr-2 flex h-11 w-11 items-center justify-center rounded-full transition-[transform,background-color] duration-200 active:scale-90 active:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#a3e635] motion-reduce:active:scale-100"
                        >
                            <span aria-hidden="true" className="relative block h-4 w-6">
                                <span className={cn('absolute right-0 top-0 h-0.5 w-6 rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none', isOpen && 'translate-y-[7px] rotate-45')} />
                                <span className={cn('absolute right-0 top-[7px] h-0.5 w-4 origin-right rounded-full bg-[#a3e635] transition-[transform,opacity] duration-300 motion-reduce:transition-none', isOpen && 'scale-x-0 opacity-0')} />
                                <span className={cn('absolute right-0 top-[14px] h-0.5 w-6 rounded-full bg-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none', isOpen && '-translate-y-[7px] -rotate-45')} />
                            </span>
                        </button>
                    </div>
                </div>
            </motion.nav>

            {/* Menú móvil a pantalla completa */}
            <AnimatePresence>
                {isOpen && <MobileMenu id={menuId} items={mobileItems} activeSection={activeSection} onClose={closeMenu} toggleRef={toggleRef} />}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
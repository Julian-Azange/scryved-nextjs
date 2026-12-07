'use client';

import { useEffect, useRef, useTransition, type RefObject } from 'react';
import { motion, type Variants } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Facebook, Instagram, Mail, MapPin, Music2 } from 'lucide-react';
import { Link, usePathname, useRouter } from '@/src/i18n/routing';
import { cn } from '@/src/lib/utils';
import { SITE } from '@/src/lib/site';
import { getLenis } from '@/src/components/motion/lenis';
import { EASE_OUT } from '@/src/components/motion/constants';
import { useMotionProfile } from '@/src/components/motion/useMotionProfile';
import SectionLink from './SectionLink';
import QuoteButton from '../ui/QuoteButton';

export type MenuItem = { id: string; name: string; number: string; href: `/#${string}` | '/about' | '/team' };

/** Menú cerrado → desplaza a la sección cuando el panel ya salió (ms). */
const SCROLL_DELAY = 320;

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Menú móvil a pantalla completa (lg:hidden).
 * - Panel sobre #050505 con cuadrícula y brillo lima tenues; enlaces numerados que entran
 *   escalonados (con reduced motion, solo opacidad).
 * - Indica la página actual (/about, /team: aria-current="page") o, en la portada, la sección que
 *   estaba en pantalla al abrir (aria-current="location").
 * - Bloquea el scroll del fondo con Lenis (stop/start) + overflow; el panel desplaza por dentro
 *   (data-lenis-prevent) en celulares horizontales de poca altura.
 * - Foco atrapado entre el botón del navbar (que pasa a X) y el panel; el resto de la página queda
 *   inert. Se cierra con Esc, con el botón y al navegar; el foco vuelve al botón (Navbar).
 * - Zonas táctiles ≥ 44 px y márgenes con safe areas (notch y barra de gestos).
 */
export default function MobileMenu({
    id,
    items,
    activeSection,
    onClose,
    toggleRef,
}: {
    id: string;
    items: MenuItem[];
    /** Sección de la portada en pantalla al abrir (solo en "/"). */
    activeSection: string | null;
    onClose: () => void;
    toggleRef: RefObject<HTMLButtonElement | null>;
}) {
    const t = useTranslations('Navbar');
    const ta = useTranslations('About');
    const pathname = usePathname();
    const panelRef = useRef<HTMLDivElement>(null);
    const { reduce } = useMotionProfile();

    // Bloqueo del fondo, Esc, foco atrapado e inert mientras el menú está abierto.
    useEffect(() => {
        const lenis = getLenis();
        lenis?.stop();
        const html = document.documentElement;
        const prevOverflow = html.style.overflow;
        html.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        const behind = Array.from(document.querySelectorAll<HTMLElement>('main, footer'));
        behind.forEach((el) => el.setAttribute('inert', ''));

        // Foco al primer enlace (sin desplazar)
        panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus({ preventScroll: true });

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                return;
            }
            if (e.key !== 'Tab' || !panelRef.current) return;
            const list = [toggleRef.current, ...Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))].filter(
                (el): el is HTMLElement => !!el && el.offsetParent !== null,
            );
            if (!list.length) return;
            const first = list[0];
            const last = list[list.length - 1];
            const current = document.activeElement as HTMLElement | null;
            const inside = current ? list.includes(current) : false;
            if (e.shiftKey && (current === first || !inside)) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && (current === last || !inside)) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('keydown', onKey);
            behind.forEach((el) => el.removeAttribute('inert'));
            html.style.overflow = prevOverflow;
            document.body.style.overflow = '';
            lenis?.start();
        };
    }, [onClose, toggleRef]);

    const list: Variants = {
        hidden: {},
        visible: { transition: { staggerChildren: reduce ? 0 : 0.055, delayChildren: reduce ? 0 : 0.08 } },
    };
    const row: Variants = reduce
        ? { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.2 } } }
        : { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } } };

    const current = (item: MenuItem): 'page' | 'location' | undefined => {
        if (!item.href.startsWith('/#')) return pathname === item.href ? 'page' : undefined;
        return pathname === '/' && activeSection && item.href === `/#${activeSection}` ? 'location' : undefined;
    };

    const social = [
        { href: SITE.social.instagram, label: 'Instagram', Icon: Instagram },
        { href: SITE.social.facebook, label: 'Facebook', Icon: Facebook },
        { href: SITE.social.tiktok, label: 'TikTok', Icon: Music2 },
    ];

    return (
        <motion.div
            ref={panelRef}
            id={id}
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.15 : 0.3, ease: EASE_OUT }}
            className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[#050505] text-white lg:hidden"
        >
            {/* Fondo de marca: cuadrícula tenue + brillo lima arriba a la derecha */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
                        backgroundSize: '44px 44px',
                        WebkitMaskImage: 'radial-gradient(ellipse 90% 70% at 70% 20%, #000 15%, transparent 75%)',
                        maskImage: 'radial-gradient(ellipse 90% 70% at 70% 20%, #000 15%, transparent 75%)',
                    }}
                />
                <div
                    className="absolute -right-1/4 -top-1/4 h-[80vw] w-[80vw] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.12) 0%, transparent 65%)' }}
                />
            </div>

            <div
                className="relative mx-auto flex min-h-full w-full max-w-xl flex-col [@media(max-height:520px)_and_(orientation:landscape)]:max-w-4xl"
                style={{
                    paddingTop: 'calc(env(safe-area-inset-top, 0px) + 84px)',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
                    paddingLeft: 'max(env(safe-area-inset-left, 0px), 1.25rem)',
                    paddingRight: 'max(env(safe-area-inset-right, 0px), 1.25rem)',
                }}
            >
                <div className="flex flex-1 flex-col gap-8 [@media(max-height:520px)_and_(orientation:landscape)]:grid [@media(max-height:520px)_and_(orientation:landscape)]:grid-cols-2 [@media(max-height:520px)_and_(orientation:landscape)]:gap-10">
                    <nav aria-label={t('menu_label')}>
                        <motion.ul initial="hidden" animate="visible" variants={list} className="border-t border-white/[0.08]">
                            {items.map((item) => {
                                const here = current(item);
                                const cls = cn(
                                    'group relative flex min-h-[52px] items-center gap-4 py-2.5 pr-1 outline-none transition-colors focus-visible:bg-white/[0.04] [@media(max-height:520px)_and_(orientation:landscape)]:min-h-[44px] [@media(max-height:520px)_and_(orientation:landscape)]:py-1.5',
                                    here ? 'text-[#a3e635]' : 'text-white active:text-[#a3e635]',
                                );
                                const inner = (
                                    <>
                                        <span aria-hidden="true" className={cn('w-6 shrink-0 font-mono text-[11px] tracking-wider', here ? 'text-[#a3e635]' : 'text-white/35')}>
                                            {item.number}
                                        </span>
                                        <span className="min-w-0 flex-1 truncate text-[clamp(1.6rem,min(8.5vw,6.2svh),2.4rem)] font-semibold leading-none tracking-tight">
                                            {item.name}
                                        </span>
                                        {here ? (
                                            <span className="flex shrink-0 items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#a3e635]">
                                                <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635] shadow-[0_0_10px_rgba(163,230,53,0.8)]" />
                                                {t('menu_here')}
                                            </span>
                                        ) : (
                                            <span aria-hidden="true" className="h-px w-5 shrink-0 bg-white/15 transition-all duration-300 group-hover:w-8 group-hover:bg-[#a3e635]" />
                                        )}
                                        {/* Barra lateral de la sección o página actual */}
                                        {here && <span aria-hidden="true" className="absolute -left-3 top-1/2 h-7 w-[2px] -translate-y-1/2 rounded-full bg-[#a3e635] min-[360px]:-left-4" />}
                                    </>
                                );
                                return (
                                    <motion.li key={item.id} variants={row} className="border-b border-white/[0.08]">
                                        {item.href.startsWith('/#') ? (
                                            <SectionLink
                                                href={item.href as `/#${string}`}
                                                onNavigate={onClose}
                                                scrollDelay={SCROLL_DELAY}
                                                aria-current={here}
                                                className={cls}
                                            >
                                                {inner}
                                            </SectionLink>
                                        ) : (
                                            <Link href={item.href} onClick={onClose} aria-current={here} className={cls}>
                                                {inner}
                                            </Link>
                                        )}
                                    </motion.li>
                                );
                            })}
                        </motion.ul>
                    </nav>

                    {/* Abajo: cotizar, idioma, contacto y redes */}
                    <motion.div
                        initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduce ? 0.2 : 0.6, delay: reduce ? 0 : 0.08 + items.length * 0.055, ease: EASE_OUT }}
                        className="mt-auto flex flex-col gap-6 [@media(max-height:520px)_and_(orientation:landscape)]:mt-0 [@media(max-height:520px)_and_(orientation:landscape)]:justify-center"
                    >
                        <QuoteButton size="lg" className="self-start" onNavigate={onClose} />

                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <LocaleSwitch onSwitch={onClose} />
                            <ul className="flex items-center gap-1" aria-label={t('social_label')}>
                                {social.map(({ href, label, Icon }) => (
                                    <li key={label}>
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={t('social_link', { network: label })}
                                            className="flex h-11 w-11 items-center justify-center rounded-full text-white/70 transition-colors hover:text-[#a3e635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635] active:scale-95"
                                        >
                                            <Icon aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={1.75} />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-col gap-1 border-t border-white/[0.08] pt-4 text-sm text-white/60">
                            <a
                                href={`mailto:${SITE.email}`}
                                className="flex min-h-[44px] items-center gap-3 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                            >
                                <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-[#a3e635]" strokeWidth={1.75} />
                                <span className="truncate">{SITE.email}</span>
                            </a>
                            <p className="flex min-h-[44px] items-center gap-3">
                                <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-[#a3e635]" strokeWidth={1.75} />
                                {ta('location')}
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
}

/** Selector de idioma ES / EN (mantiene la página actual). */
function LocaleSwitch({ onSwitch }: { onSwitch: () => void }) {
    const t = useTranslations('Navbar');
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [pending, startTransition] = useTransition();

    return (
        <div role="group" aria-label={t('language_label')} className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {(['es', 'en'] as const).map((l) => {
                const active = l === locale;
                return (
                    <button
                        key={l}
                        type="button"
                        lang={l}
                        aria-label={t(`language_${l}`)}
                        aria-pressed={active}
                        disabled={pending}
                        onClick={() => {
                            if (active) return;
                            onSwitch();
                            startTransition(() => router.replace(pathname, { locale: l }));
                        }}
                        className={cn(
                            'min-h-[44px] min-w-[52px] rounded-full px-3 font-mono text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]',
                            active ? 'bg-[#a3e635] text-[#050505]' : 'text-white/70 hover:text-white',
                        )}
                    >
                        {l}
                    </button>
                );
            })}
        </div>
    );
}

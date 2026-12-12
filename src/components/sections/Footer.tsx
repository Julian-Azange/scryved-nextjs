'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Music2 } from 'lucide-react';
import { SITE, whatsappLink } from '@/src/lib/site';
import { Link } from '@/src/i18n/routing';
import SectionLink from '@/src/components/layout/SectionLink';
import FooterWordmark from '@/src/components/ui/FooterWordmark';
import Magnetic from '@/src/components/motion/Magnetic';
import NewBadge from '@/src/components/promo/NewBadge';
import CookieSettingsButton from '@/src/components/legal/CookieSettingsButton';
import { EASE_OUT } from '@/src/components/motion/constants';

const footerStyles = `
@keyframes footer-orb {
    0%, 100% { transform: translate(-50%, 0) scale(1); }
    50% { transform: translate(calc(-50% + 20px), -30px) scale(1.05); }
}
@media (prefers-reduced-motion: reduce) {
    .footer-orb { animation: none !important; }
}
`;

export default function Footer() {
    const t = useTranslations('Footer');
    const currentYear = new Date().getFullYear();

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: footerStyles }} />
            <footer 
                className="relative min-h-[100dvh] flex flex-col justify-end overflow-hidden"
                style={{ background: '#050505' }}
            >
                {/* ═══ Fondo: brillo radial, cuadrícula, ruido y línea de luz ═══ */}
                <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                    {/* Brillo verde superior, muy suave */}
                    <div
                        className="absolute inset-x-0 top-0 h-[70%]"
                        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(163,230,53,0.09) 0%, rgba(163,230,53,0.025) 40%, transparent 75%)' }}
                    />
                    {/* Brillo inferior que respira (solo transform) */}
                    <div
                        className="footer-orb absolute"
                        style={{
                            bottom: '-10%',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '70vw',
                            height: '45vw',
                            maxWidth: '1000px',
                            maxHeight: '520px',
                            borderRadius: '50%',
                            background: 'radial-gradient(ellipse, rgba(163, 230, 53, 0.10) 0%, transparent 70%)',
                            filter: 'blur(60px)',
                            animation: 'footer-orb 15s ease-in-out infinite',
                            willChange: 'transform',
                        }}
                    />
                    {/* Cuadrícula sutil que se desvanece hacia los bordes */}
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage:
                                'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
                            backgroundSize: '64px 64px',
                            backgroundPosition: 'center top',
                            WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, #000 20%, transparent 80%)',
                            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 30%, #000 20%, transparent 80%)',
                        }}
                    />
                    {/* Ruido */}
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E")`,
                            opacity: 0.4,
                        }}
                    />
                    {/* Línea de luz en el borde superior + halo */}
                    <div
                        className="absolute top-0 left-1/2 -translate-x-1/2 w-[min(90%,1100px)] h-px"
                        style={{ background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.7) 50%, transparent)' }}
                    />
                    <div
                        className="absolute top-0 left-1/2 -translate-x-1/2 w-[min(70%,800px)] h-16"
                        style={{ background: 'radial-gradient(ellipse 50% 100% at 50% 0%, rgba(163,230,53,0.18), transparent 70%)' }}
                    />
                </div>

                {/* ═══ Content (Pushed slightly up to leave room for massive text) ═══ */}
                <div className="container relative z-10 px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28 mx-auto max-w-[1920px] flex flex-col flex-grow justify-center pt-20 pb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, ease: EASE_OUT }}
                        className="relative bg-[#0a0a0a]/70 backdrop-blur-2xl border border-white/[0.06] rounded-[2rem] md:rounded-[3rem] p-8 md:p-16 lg:p-12 xl:p-20 shadow-[0_0_50px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.04)] overflow-hidden"
                    >
                        {/* Reflejo del borde superior y brillo de esquina */}
                        <div aria-hidden="true" className="pointer-events-none absolute inset-x-10 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.35), transparent)' }} />
                        <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full" style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.07), transparent 70%)' }} />
                        {/* Content Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_0.8fr_1fr_1.25fr] gap-12 lg:gap-10 xl:gap-16 relative z-10">

                            {/* Column 1: Brand */}
                            <div className="space-y-8">
                                <div className="relative w-40 h-10">
                                    <Image
                                        src="/assets/logos/LOGO.png"
                                        alt="Scryved"
                                        fill
                                        sizes="160px"
                                        className="object-contain object-left brightness-0 invert"
                                    />
                                </div>
                                <p className="text-white/50 text-sm md:text-base leading-relaxed max-w-xs font-medium">
                                    {t('brand_description')}
                                </p>
                                <div className="flex flex-wrap gap-3 pt-2">
                                    <SocialLink href={SITE.social.instagram} label="Instagram" icon={<Instagram size={18} />} />
                                    <SocialLink href={SITE.social.facebook} label="Facebook" icon={<Facebook size={18} />} />
                                    <SocialLink href={SITE.social.tiktok} label="TikTok" icon={<Music2 size={18} />} />
                                    <SocialLink href={whatsappLink()} label="WhatsApp" icon={<MessageCircle size={18} />} />
                                </div>
                            </div>

                            {/* Column 2: Navigation */}
                            <div>
                                <h2 className="text-lime-gradient font-bold text-white text-lg md:text-xl mb-6 md:mb-8 tracking-wide uppercase text-[10px] md:text-sm text-[#a3e635]">{t('company.title')}</h2>
                                <ul className="space-y-4 text-sm md:text-base font-semibold text-white/70">
                                    <li><Link href="/" className="hover:text-[#a3e635] transition-colors">{t('nav.home')}</Link></li>
                                    <li><Link href="/about" className="hover:text-[#a3e635] transition-colors">{t('nav.about')}</Link></li>
                                    <li><SectionLink href="/#services" className="hover:text-[#a3e635] transition-colors">{t('nav.services')}</SectionLink></li>
                                    <li><SectionLink href="/#portfolio" className="hover:text-[#a3e635] transition-colors">{t('nav.portfolio')}</SectionLink></li>
                                </ul>
                            </div>

                            {/* Column 3: Services */}
                            <div>
                                <h2 className="text-lime-gradient font-bold text-white text-lg md:text-xl mb-6 md:mb-8 tracking-wide uppercase text-[10px] md:text-sm text-[#a3e635]">{t('services.title')}</h2>
                                <ul className="space-y-4 text-sm md:text-base font-semibold text-white/70">
                                    <li><SectionLink href="/#services" className="hover:text-[#a3e635] transition-colors">{t('services.web')}</SectionLink></li>
                                    <li><SectionLink href="/#services" className="hover:text-[#a3e635] transition-colors">{t('services.mobile')}</SectionLink></li>
                                    <li><SectionLink href="/#services" className="hover:text-[#a3e635] transition-colors">{t('services.uiux')}</SectionLink></li>
                                    <li><Link href="/servicios/mantenimiento-equipos" className="hover:text-[#a3e635] transition-colors">{t('services.maintenance')}</Link></li>
                                    <li className="flex items-center gap-2">
                                        <span>Antojo</span>
                                        <NewBadge medium="footer" />
                                    </li>
                                </ul>
                            </div>

                            {/* Column 4: Contact */}
                            <div>
                                <h2 className="text-lime-gradient font-bold text-white text-lg md:text-xl mb-6 md:mb-8 tracking-wide uppercase text-[10px] md:text-sm text-[#a3e635]">{t('contact_title')}</h2>
                                <ul className="space-y-6 text-sm md:text-base lg:text-sm xl:text-base font-medium text-white/70">
                                    <li className="group flex items-start gap-3">
                                        <ContactIcon><MapPin size={16} strokeWidth={1.75} /></ContactIcon>
                                        <span className="leading-relaxed pt-1.5">{t('address')}</span>
                                    </li>
                                    <li className="group flex items-center gap-3">
                                        <ContactIcon><Mail size={16} strokeWidth={1.75} /></ContactIcon>
                                        <a href={`mailto:${SITE.email}`} className="hover:text-white transition-colors font-semibold">{SITE.email.split('@')[0]}@<wbr />{SITE.email.split('@')[1]}</a>
                                    </li>
                                    <li className="group flex items-center gap-3">
                                        <ContactIcon><MessageCircle size={16} strokeWidth={1.75} /></ContactIcon>
                                        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors font-semibold">{SITE.phoneDisplay}</a>
                                    </li>
                                </ul>
                            </div>

                        </div>
                    </motion.div>
                </div>

                {/* --- BOTTOM PILL --- */}
                <div className="container relative z-10 px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28 mx-auto max-w-[1920px] mb-8 md:mb-12">
                    <div className="bg-[#0a0a0a]/80 backdrop-blur-xl border border-white/5 rounded-[2rem] px-6 md:px-8 py-5 flex flex-col md:flex-row justify-between items-center gap-4 md:gap-8 text-xs md:text-sm text-white/50 shadow-sm text-center md:text-left">
                        {/* Bloque legal: titular (persona natural), datos de contacto y copyright */}
                        <div className="w-full min-w-0 md:w-auto space-y-1.5">
                            <p className="font-medium text-white/65">{t('legal_statement', { owner: SITE.legal.owner })}</p>
                            {/* flex-wrap: en móvil la dirección va en su línea y debajo correo · WhatsApp */}
                            <address className="not-italic flex flex-wrap justify-center md:justify-start gap-x-2 gap-y-0.5 text-[11px] md:text-xs text-white/40 leading-relaxed">
                                <span className="w-full md:w-auto">{SITE.legal.address}</span>
                                <span aria-hidden="true" className="hidden md:inline text-white/20">·</span>
                                <a href={`mailto:${SITE.email}`} className="hover:text-white transition-colors">{SITE.email}</a>
                                <span aria-hidden="true" className="text-white/20">·</span>
                                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap hover:text-white transition-colors">WhatsApp {SITE.phoneDisplay}</a>
                            </address>
                            {/* El año del servidor (UTC) y el del navegador difieren unas horas cada 31 de diciembre: sin aviso de hidratación. */}
                            <p className="text-[11px] text-white/30" suppressHydrationWarning>{t('copyright', { year: currentYear, owner: SITE.legal.owner })}</p>
                        </div>
                        <div className="flex flex-wrap md:flex-nowrap justify-center md:shrink-0 gap-x-6 gap-y-2 font-semibold uppercase tracking-widest text-[10px] md:text-xs">
                            <Link href="/privacy" className="hover:text-white transition-colors">{t('privacy')}</Link>
                            <Link href="/terms" className="hover:text-white transition-colors">{t('terms')}</Link>
                            <CookieSettingsButton className="uppercase tracking-widest hover:text-white transition-colors">{t('cookies')}</CookieSettingsButton>
                        </div>
                    </div>
                </div>

                {/* --- MASSIVE Footer Brand --- */}
                <FooterWordmark />

            </footer>
        </>
    );
}

// Recuadro del ícono de contacto: borde verde tenue; al pasar el cursor por la fila se ilumina.
const ContactIcon = ({ children }: { children: React.ReactNode }) => (
    <span
        aria-hidden="true"
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#a3e635]/20 bg-[#a3e635]/[0.04] text-[#a3e635] transition-all duration-300 group-hover:border-[#a3e635]/60 group-hover:bg-[#a3e635]/10 group-hover:shadow-[0_0_18px_rgba(163,230,53,0.25)] motion-safe:group-hover:-translate-y-0.5"
    >
        {children}
    </span>
);

// Componente SocialLink
const SocialLink = ({ href, icon, label }: { href: string, icon: React.ReactNode, label: string }) => (
    <Magnetic strength={0.35}>
    <a
        href={href}
        aria-label={label}
        target="_blank"
        rel="noopener noreferrer"
        className="w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/50 hover:bg-[#a3e635] hover:text-[#050505] hover:border-[#a3e635] transition-all duration-300 motion-safe:hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(163,230,53,0.35)] shadow-[0_0_15px_rgba(0,0,0,0.3)]"
    >
        {icon}
    </a>
    </Magnetic>
);
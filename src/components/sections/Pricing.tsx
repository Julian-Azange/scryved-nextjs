'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { motion, useInView, Variants, AnimatePresence } from 'framer-motion';
import { Compass, GraduationCap, Check, X } from 'lucide-react';
import { whatsappLink } from '@/src/lib/site';
import RevealText from '@/src/components/motion/RevealText';
import Magnetic from '@/src/components/motion/Magnetic';
import { EASE_OUT } from '@/src/components/motion/constants';

/* ─── Animation Variants ─── */
const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } }
};

const stagger: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } }
};

const cardMotion = {
    layout: true,
    initial: { opacity: 0, scale: 0.97, y: 20 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.97, y: -20 },
    transition: { duration: 0.4, ease: EASE_OUT },
} as const;

/* ─── Helpers ─── */
const CheckIcon = () => (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 4 }}>
        <circle cx="8" cy="8" r="8" fill="rgba(163,230,53,0.12)" />
        <path d="M5 8L7 10L11 6" stroke="#a3e635" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const WhatsAppIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.938-1.418A9.956 9.956 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a7.956 7.956 0 01-4.066-1.115l-.292-.173-3.036.872.853-3.099-.19-.317A7.96 7.96 0 014 12c0-4.418 3.582-8 8-8s8 3.582 8 8-3.582 8-8 8z" />
    </svg>
);

type Category = { id: string; label: string };

type Plan = {
    id: string;
    category: string;
    /** 'hero' = tarjeta grande destacada; 'side' = tarjeta premium que la acompaña. */
    layout?: 'hero' | 'side';
    name: string;
    tagline: string;
    description?: string;
    /** Sin precio → "Cotizar". */
    price?: string;
    /** Muestra la etiqueta "Desde" (solo donde aplica). */
    from?: boolean;
    /** Dominio y hosting: incluido o no (siempre visible en las tarjetas de desarrollo web). */
    hosting?: { included: boolean; label: string };
    promo_message?: string;
    featured: boolean;
    features: string[];
    cta?: string;
    /** Mensaje de WhatsApp propio; si no hay, se usa el genérico con el nombre del plan. */
    whatsapp_message?: string;
};

export default function Pricing() {
    const t = useTranslations('Pricing');
    const sectionRef = useRef(null);
    const isInView = useInView(sectionRef, { once: true, amount: 0.05 });

    const categories = t.raw('categories') as Category[];
    const plans = t.raw('plans') as Plan[];

    // Pestaña inicial: la primera categoría.
    const [activeTab, setActiveTab] = useState<string>(() => categories?.[0]?.id ?? 'web');

    const planLink = (plan: Plan) =>
        whatsappLink(plan.whatsapp_message ?? t('whatsapp_message', { plan: plan.name }));

    const filteredPlans = plans.filter(p => p.category === activeTab);
    const isAdvisory = filteredPlans.some(p => p.layout);

    return (
        <section
            id="pricing"
            ref={sectionRef}
            className="relative overflow-hidden py-24 md:py-32"
            style={{ background: '#050505' }}
        >
            {/* Background Glow */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{
                    width: '80vw', height: '60vw', maxWidth: '1000px', maxHeight: '700px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(163, 230, 53, 0.04) 0%, transparent 65%)',
                    filter: 'blur(100px)',
                }} />
                <div className="absolute top-0 left-0 right-0 h-px" style={{
                    background: 'linear-gradient(90deg, transparent, rgba(163, 230, 53, 0.12), transparent)',
                }} />
            </div>

            <div className="container relative z-10 w-full px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28 mx-auto max-w-[1920px]">

                {/* ─── Header ─── */}
                <motion.div
                    variants={stagger}
                    initial="hidden"
                    animate={isInView ? 'visible' : 'hidden'}
                    className="mb-12 md:mb-16"
                >
                    <motion.div variants={fadeUp} className="flex justify-between items-start mb-6">
                        <span
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.2em] uppercase"
                            style={{ border: '1px solid rgba(163,230,53,0.2)', background: 'rgba(163,230,53,0.05)', color: '#a3e635' }}
                        >
                            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#a3e635' }} />
                            <span className="text-lime-gradient">{t('tag')}</span>
                        </span>
                        <span className="hidden md:block text-[11px] font-mono tracking-widest text-white/20">[05]</span>
                    </motion.div>

                    <h2 className="text-[clamp(2.5rem,9vw,11rem)] font-black tracking-tighter leading-[0.85] uppercase text-white mb-5">
                        <RevealText text={t('title')} />{' '}
                        <RevealText text={t('title_highlight')} delay={0.12} className="text-[#a3e635] italic" />
                    </h2>

                    <motion.p variants={fadeUp} className="text-base md:text-lg text-white/45 max-w-2xl leading-relaxed">
                        {t('subtitle')}
                    </motion.p>
                </motion.div>

                {/* ─── Tabs Navigation ─── */}
                <motion.div
                    variants={fadeUp}
                    initial="hidden"
                    animate={isInView ? 'visible' : 'hidden'}
                    className="flex flex-wrap gap-2 md:gap-4 justify-start md:justify-center mb-12"
                >
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            type="button"
                            onClick={() => setActiveTab(cat.id)}
                            aria-pressed={activeTab === cat.id}
                            className="relative px-5 py-2.5 rounded-full text-xs md:text-sm font-semibold tracking-wide transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                            style={{
                                color: activeTab === cat.id ? '#050505' : 'rgba(255,255,255,0.6)',
                            }}
                        >
                            {activeTab === cat.id && (
                                <motion.div
                                    layoutId="activeTabIndicator"
                                    className="absolute inset-0 rounded-full z-0"
                                    style={{ background: '#a3e635' }}
                                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                />
                            )}
                            <span className="relative z-10">{cat.label}</span>
                        </button>
                    ))}
                </motion.div>

                {/* ─── Huge Background Text for Glassmorphism Effect ─── */}
                <div aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none select-none z-0 mt-32 md:mt-20">
                    <p className="text-[18vw] md:text-[14vw] font-black uppercase text-white/5 tracking-tighter whitespace-nowrap">
                        {t('title')}
                    </p>
                </div>

                {/* ─── Cards ─── */}
                <div
                    className={
                        isAdvisory
                            ? 'grid grid-cols-1 xl:grid-cols-12 gap-6 md:gap-8 w-full max-w-7xl mx-auto relative z-10'
                            : filteredPlans.length > 1
                                ? 'grid grid-cols-1 lg:grid-cols-3 items-stretch gap-6 lg:gap-5 xl:gap-8 w-full max-w-[480px] lg:max-w-7xl mx-auto relative z-10'
                                : 'grid grid-cols-1 w-full max-w-[400px] mx-auto relative z-10'
                    }
                >
                    <AnimatePresence mode="popLayout">
                        {filteredPlans.map((plan) =>
                            plan.layout === 'hero' ? (
                                <AdvisoryCard key={plan.id} plan={plan} t={t} href={planLink(plan)} />
                            ) : plan.layout === 'side' ? (
                                <CoursesCard key={plan.id} plan={plan} t={t} href={planLink(plan)} />
                            ) : (
                                <PlanCard key={plan.id} plan={plan} t={t} href={planLink(plan)} />
                            )
                        )}
                    </AnimatePresence>
                </div>

                {/* ─── Bottom Note ─── */}
                <motion.p
                    variants={fadeUp}
                    initial="hidden"
                    animate={isInView ? 'visible' : 'hidden'}
                    transition={{ delay: 0.4 }}
                    className="text-center text-[11px] md:text-xs text-white/40 font-mono mt-10 md:mt-12 tracking-wide max-w-xl mx-auto"
                >
                    * {t('note')}
                </motion.p>

            </div>
        </section>
    );
}

type T = ReturnType<typeof useTranslations<'Pricing'>>;
type CardProps = { plan: Plan; t: T; href: string };

/* ─── Precio: "Desde" solo donde aplica; altura reservada para que las tarjetas se comparen ─── */
function Price({ plan, t, featured }: { plan: Plan; t: T; featured?: boolean }) {
    if (!plan.price) {
        return (
            <div className="flex flex-col">
                <p className="text-[10px] font-mono tracking-widest uppercase text-white/40 mb-1 min-h-[15px]">{t('quote_hint')}</p>
                <p className="font-black tracking-tighter leading-none text-4xl md:text-5xl text-white">{t('quote')}</p>
            </div>
        );
    }
    return (
        <div className="flex flex-col">
            {/* Espacio reservado aunque no lleve "Desde": los precios quedan alineados entre tarjetas */}
            <p className="text-[10px] font-mono tracking-widest uppercase text-white/45 mb-1 min-h-[15px]">
                {plan.from ? t('from') : ''}
            </p>
            <p className="flex items-baseline gap-2 font-black tracking-tighter leading-none">
                <span className={`text-4xl md:text-5xl lg:text-4xl xl:text-5xl ${featured ? 'text-lime-gradient text-[#a3e635]' : 'text-white'}`}>
                    ${plan.price}
                </span>
                <span className="text-xs font-mono font-medium tracking-normal text-white/40">{t('currency')}</span>
            </p>
        </div>
    );
}

/* ─── Dominio y hosting: incluido (check lima) o no incluido (X, borde punteado) ─── */
function HostingRow({ hosting }: { hosting: NonNullable<Plan['hosting']> }) {
    return hosting.included ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#a3e635]/25 bg-[#a3e635]/[0.06] px-3.5 py-2.5">
            <Check size={15} strokeWidth={2.5} className="mt-0.5 shrink-0 text-[#a3e635]" aria-hidden="true" />
            <span className="text-[13px] font-semibold leading-snug text-white/90">{hosting.label}</span>
        </div>
    ) : (
        <div className="flex items-start gap-2.5 rounded-xl border border-dashed border-white/20 bg-white/[0.02] px-3.5 py-2.5">
            <X size={15} strokeWidth={2.5} className="mt-0.5 shrink-0 text-white/55" aria-hidden="true" />
            <span className="text-[13px] font-semibold leading-snug text-white/70">{hosting.label}</span>
        </div>
    );
}

function CtaButton({ href, label, text, primary }: { href: string; label: string; text: string; primary?: boolean }) {
    return (
        <Magnetic strength={0.12} className="flex w-full">
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={
                    primary
                        ? 'flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-[13px] tracking-wide transition-all duration-300 bg-[#a3e635] text-[#050505] shadow-[0_0_30px_rgba(163,230,53,0.25)] hover:bg-white hover:shadow-[0_0_40px_rgba(163,230,53,0.4)]'
                        : 'flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-[13px] tracking-wide transition-all duration-300 bg-white/[0.06] backdrop-blur-md text-white/85 border border-white/10 hover:border-[#a3e635]/40 hover:text-[#a3e635] hover:bg-[#a3e635]/[0.08] hover:shadow-[0_0_20px_rgba(163,230,53,0.1)]'
                }
            >
                <WhatsAppIcon />
                {text}
            </a>
        </Magnetic>
    );
}

/* ─── Tarjeta estándar (desarrollo web e infraestructura) ─── */
function PlanCard({ plan, t, href }: CardProps) {
    return (
        <motion.article
            {...cardMotion}
            className="relative flex flex-col rounded-[2rem] overflow-hidden w-full backdrop-blur-2xl"
            style={{
                background: plan.featured ? 'rgba(163, 230, 53, 0.04)' : 'rgba(255, 255, 255, 0.02)',
                border: plan.featured ? '1px solid rgba(163, 230, 53, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: plan.featured
                    ? '0 0 60px rgba(163,230,53,0.07), inset 0 1px 0 rgba(163,230,53,0.15)'
                    : 'inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
        >
            {plan.featured && (
                <div className="absolute top-0 left-0 right-0 flex justify-center z-10">
                    <span className="text-[10px] font-bold tracking-[0.18em] uppercase px-5 py-1.5 rounded-b-xl" style={{ background: '#a3e635', color: '#050505' }}>
                        {t('featured_badge')}
                    </span>
                </div>
            )}

            <div className="flex flex-col flex-1 p-6 md:p-8 lg:p-6 xl:p-8 gap-5 pt-10 lg:pt-10 xl:pt-10">
                <header className="flex flex-col gap-1 min-h-[64px] lg:min-h-[116px] xl:min-h-[64px]">
                    <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight">{plan.name}</h3>
                    <p className="text-xs md:text-[13px] text-white/50 font-mono leading-snug">{plan.tagline}</p>
                </header>

                <Price plan={plan} t={t} featured={plan.featured} />

                {plan.hosting && <HostingRow hosting={plan.hosting} />}

                {plan.promo_message && (
                    <div className="bg-[#a3e635]/10 border border-[#a3e635]/20 rounded-xl p-3">
                        <p className="text-lime-gradient text-[#a3e635] text-[12px] font-medium leading-relaxed">{plan.promo_message}</p>
                    </div>
                )}

                <div className="w-full" style={{ height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)' }} />

                <div className="flex-1">
                    <p className="text-[10px] font-mono tracking-widest uppercase text-white/45 mb-3">{t('includes')}</p>
                    <ul className="flex flex-col gap-3">
                        {plan.features.map((feature) => (
                            <li key={feature} className="flex items-start gap-3">
                                <CheckIcon />
                                <span className="text-[14px] text-white/75 leading-relaxed">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="mt-4">
                    <CtaButton href={href} label={t('ask_price_label', { plan: plan.name })} text={t('ask_price')} primary={plan.featured} />
                </div>
            </div>
        </motion.article>
    );
}

/* ─── Borde con degradado lima (1 px) para las tarjetas premium ─── */
const premiumFrame = {
    background: 'linear-gradient(140deg, rgba(163,230,53,0.55), rgba(163,230,53,0.08) 35%, rgba(255,255,255,0.06) 65%, rgba(163,230,53,0.3))',
};

/* ─── Asesoría tecnológica: tarjeta grande destacada ─── */
function AdvisoryCard({ plan, t, href }: CardProps) {
    return (
        <motion.article {...cardMotion} className="relative xl:col-span-7 rounded-[2rem] p-px" style={premiumFrame}>
            <div className="relative h-full overflow-hidden rounded-[calc(2rem-1px)] bg-[#0a0b09]/95 backdrop-blur-2xl p-7 md:p-10 lg:p-12 flex flex-col gap-8">
                {/* Brillo de esquina y cuadrícula sutil */}
                <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full" style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.14), transparent 65%)' }} />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                        WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 85% 0%, #000, transparent 75%)',
                        maskImage: 'radial-gradient(ellipse 70% 60% at 85% 0%, #000, transparent 75%)',
                    }}
                />

                <div className="relative flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div className="flex flex-col gap-4 max-w-xl">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a3e635]/30 bg-[#a3e635]/10 text-[#a3e635] shadow-[0_0_24px_rgba(163,230,53,0.18)]">
                            <Compass size={22} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <div>
                            <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.05] text-white">{plan.name}</h3>
                            <p className="mt-2 text-xs md:text-[13px] font-mono text-white/50">{plan.tagline}</p>
                        </div>
                        {plan.description && <p className="text-[15px] md:text-base leading-relaxed text-white/65">{plan.description}</p>}
                    </div>
                    <div className="md:text-right shrink-0">
                        <Price plan={plan} t={t} />
                    </div>
                </div>

                <ul className="relative grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {plan.features.map((feature, i) => (
                        <li key={feature} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3.5">
                            <span className="font-mono text-[11px] text-[#a3e635]/80">{String(i + 1).padStart(2, '0')}</span>
                            <span className="text-[14px] font-medium leading-snug text-white/85">{feature}</span>
                        </li>
                    ))}
                </ul>

                <div className="relative mt-auto flex flex-col md:flex-row md:items-center gap-5">
                    {plan.promo_message && (
                        <p className="flex-1 rounded-xl border border-[#a3e635]/25 bg-[#a3e635]/10 px-4 py-3 text-[13px] font-semibold leading-relaxed text-lime-gradient text-[#a3e635]">
                            {plan.promo_message}
                        </p>
                    )}
                    <div className="md:w-60 shrink-0">
                        <CtaButton href={href} label={t('ask_price_label', { plan: plan.name })} text={t('ask_price')} primary />
                    </div>
                </div>
            </div>
        </motion.article>
    );
}

/* ─── Cursos de tecnología: tarjeta premium que acompaña a la asesoría ─── */
function CoursesCard({ plan, t, href }: CardProps) {
    return (
        <motion.article {...cardMotion} className="relative xl:col-span-5 rounded-[2rem] p-px" style={premiumFrame}>
            <div className="relative h-full overflow-hidden rounded-[calc(2rem-1px)] bg-[#0a0b09]/95 backdrop-blur-2xl p-7 md:p-10 flex flex-col gap-7">
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full" style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.1), transparent 65%)' }} />
                {/* Líneas de código decorativas */}
                <div aria-hidden="true" className="pointer-events-none absolute top-8 right-8 hidden sm:flex flex-col items-end gap-1.5 opacity-60">
                    <span className="h-1 w-16 rounded-full bg-[#a3e635]/30" />
                    <span className="h-1 w-10 rounded-full bg-white/10" />
                    <span className="h-1 w-20 rounded-full bg-white/10" />
                    <span className="h-1 w-8 rounded-full bg-[#a3e635]/20" />
                </div>

                <div className="relative flex flex-col gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#a3e635]/30 bg-[#a3e635]/10 text-[#a3e635] shadow-[0_0_24px_rgba(163,230,53,0.18)]">
                        <GraduationCap size={22} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div>
                        <h3 className="text-3xl md:text-4xl font-bold tracking-tight leading-[1.05] text-white">{plan.name}</h3>
                        <p className="mt-2 text-xs md:text-[13px] font-mono text-white/50">{plan.tagline}</p>
                    </div>
                    {plan.description && <p className="text-[15px] leading-relaxed text-white/65">{plan.description}</p>}
                </div>

                <Price plan={plan} t={t} />

                <ul className="relative flex flex-col gap-3 flex-1">
                    {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3">
                            <CheckIcon />
                            <span className="text-[14px] text-white/80 leading-relaxed">{feature}</span>
                        </li>
                    ))}
                </ul>

                <div className="relative">
                    <CtaButton href={href} label={t('ask_price_label', { plan: plan.name })} text={plan.cta ?? t('ask_price')} />
                </div>
            </div>
        </motion.article>
    );
}

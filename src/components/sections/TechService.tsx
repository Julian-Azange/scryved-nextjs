'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/src/i18n/routing';
import { whatsappLink } from '@/src/lib/site';
import Magnetic from '@/src/components/motion/Magnetic';
import HardwareCleanAnimation from '@/src/components/tech/HardwareCleanAnimation';
import SceneFrame from '@/src/components/tech/SceneFrame';
import { EASE_OUT, VIEWPORT } from '@/src/components/motion/constants';

/**
 * Servicio técnico (mantenimiento de computadores): es un servicio, no un plan, así que vive
 * fuera de Planes en una franja horizontal propia, entre Planes y Contacto (ancla #maintenance).
 */
export default function TechService() {
    const t = useTranslations('TechService');
    const features = t.raw('features') as string[];

    return (
        <section id="maintenance" aria-labelledby="maintenance-title" className="relative py-12 md:py-20" style={{ background: '#050505' }}>
            <div className="container w-full px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28 mx-auto max-w-[1920px]">
                <motion.div
                    initial={{ opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT}
                    transition={{ duration: 0.8, ease: EASE_OUT }}
                    data-motion
                    data-scene-hover
                    className="relative max-w-7xl mx-auto overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#0b0c0a]"
                >
                    {/* Franja diagonal tenue + acento lima a la izquierda: distinto de las tarjetas de Planes */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                            backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 14px)',
                            WebkitMaskImage: 'linear-gradient(90deg, transparent 30%, #000 100%)',
                            maskImage: 'linear-gradient(90deg, transparent 30%, #000 100%)',
                        }}
                    />
                    <div aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#a3e635] via-[#a3e635]/50 to-transparent" />
                    <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-1/3 h-60 w-60 rounded-full" style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.08), transparent 70%)' }} />

                    {/*
                      Móvil: ilustración arriba (140 px) y contenido apilado.
                      768–1023: ilustración a la izquierda; título, "Incluye" y precio apilados.
                      1024–1279: ilustración | título + "Incluye" | precio.
                      ≥1280: ilustración | título | "Incluye" | precio.
                    */}
                    <div className="relative grid grid-cols-1 md:grid-cols-[150px_1fr] lg:grid-cols-[160px_1fr] xl:grid-cols-[176px_1fr] gap-7 md:gap-10 xl:gap-12 p-7 md:p-10 lg:px-12">
                        {/* Ilustración animada: limpieza del computador por dentro */}
                        {/* Al pasar el cursor por el banner (puntero fino) la limpieza va 1,6× más rápido. */}
                        <SceneFrame className="mx-auto h-[156px] w-[140px] md:mx-0 md:h-auto md:min-h-[176px] md:w-full self-stretch">
                            <HardwareCleanAnimation className="absolute inset-2.5" />
                        </SceneFrame>

                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] xl:grid-cols-[1.15fr_1fr_auto] gap-7 lg:gap-x-10 lg:gap-y-6 xl:gap-12 items-center">
                        {/* Título */}
                        <div className="lg:col-start-1 lg:row-start-1">
                            <p className="text-[10px] md:text-[11px] font-mono uppercase tracking-[0.2em] text-[#a3e635]/80">{t('tag')}</p>
                            <h2 id="maintenance-title" className="mt-1 text-3xl md:text-4xl font-bold tracking-tight text-white">{t('title')}</h2>
                            <p className="mt-2 text-sm md:text-[15px] leading-relaxed text-white/55 max-w-md">{t('description')}</p>
                        </div>

                        {/* Qué incluye */}
                        <div className="lg:col-start-1 lg:row-start-2 xl:col-start-2 xl:row-start-1">
                            <p className="text-[10px] font-mono tracking-widest uppercase text-white/45 mb-3">{t('includes')}</p>
                            <ul className="flex flex-col gap-2.5">
                                {features.map((feature) => (
                                    <li key={feature} className="flex items-center gap-3 text-[14px] text-white/80">
                                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#a3e635]" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Precio + acciones */}
                        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:row-span-2 xl:col-start-3 xl:row-span-1 lg:min-w-[250px] lg:border-l lg:border-white/[0.08] lg:pl-10">
                            <p className="flex items-baseline gap-2 font-black tracking-tighter leading-none">
                                <span className="text-4xl md:text-5xl text-lime-gradient text-[#a3e635]">${t('price')}</span>
                                <span className="text-xs font-mono font-medium tracking-normal text-white/40">{t('currency')}</span>
                            </p>
                            <Magnetic strength={0.12} className="flex w-full">
                                <a
                                    href={whatsappLink(t('whatsapp_message'))}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={t('cta_label')}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#a3e635] py-3.5 text-[13px] font-bold tracking-wide text-[#050505] shadow-[0_0_30px_rgba(163,230,53,0.2)] transition-all duration-300 hover:bg-white hover:shadow-[0_0_40px_rgba(163,230,53,0.35)]"
                                >
                                    {t('cta')}
                                </a>
                            </Magnetic>
                            <Link
                                href="/servicios/mantenimiento-equipos"
                                className="group inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold text-white/60 transition-colors hover:text-[#a3e635]"
                            >
                                {t('details')}
                                <ArrowUpRight size={15} aria-hidden="true" className="transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

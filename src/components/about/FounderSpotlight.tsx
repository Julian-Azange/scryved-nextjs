'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight, Linkedin, MapPin, MessageCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { whatsappLink } from '@/src/lib/site';
import { FOUNDER_ID, team } from '@/src/data/team';
import RevealText from '@/src/components/motion/RevealText';
import RevealImage from '@/src/components/motion/RevealImage';
import Magnetic from '@/src/components/motion/Magnetic';
import Motif from '@/src/components/team/Motif';
import { DURATION, EASE_OUT, STAGGER, VIEWPORT } from '@/src/components/motion/constants';

type MemberTexts = { id: string; role: string; profession: string };

const rise: Variants = {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

/** Esquinas lima del retrato (decorativas). */
function Corners() {
    const c = 'absolute h-5 w-5 border-[#a3e635]/70';
    return (
        <span aria-hidden="true" className="pointer-events-none absolute -inset-2 z-[2] md:-inset-3">
            <span className={cn(c, 'left-0 top-0 border-l border-t')} />
            <span className={cn(c, 'right-0 top-0 border-r border-t')} />
            <span className={cn(c, 'bottom-0 left-0 border-b border-l')} />
            <span className={cn(c, 'bottom-0 right-0 border-b border-r')} />
        </span>
    );
}

/**
 * "Quién está detrás": Julián como protagonista de /about (y cabecera del equipo en /team).
 * Retrato grande con barrido (RevealImage), nombre que sube desde una máscara (RevealText) y el
 * resto del bloque en cascada. Texto en primera persona (About.founder_bio), cita y botón para
 * cotizar por WhatsApp. Reduced motion: todo visible desde el primer pintado ([data-motion]).
 *
 * @param compact Versión de /team: solo el primer párrafo y un titular algo menor.
 */
export default function FounderSpotlight({ compact = false }: { compact?: boolean }) {
    const t = useTranslations('About');
    const tt = useTranslations('Team');
    const founder = team.find((m) => m.id === FOUNDER_ID)!;
    const texts = (tt.raw('members') as MemberTexts[]).find((m) => m.id === FOUNDER_ID)!;
    const bio = t.raw('founder_bio') as string[];
    const [first, ...rest] = founder.name.split(' ');
    const linkedin = founder.links?.find((l) => l.kind === 'linkedin');

    return (
        <section id="founder" aria-labelledby="founder-name" className={cn('relative overflow-hidden', compact ? 'pb-16 md:pb-24' : 'py-20 md:py-32')}>
            {/* Brillo lima detrás del retrato */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[15%] top-[10%] h-[60vw] max-h-[760px] w-[60vw] max-w-[760px] rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.08) 0%, transparent 62%)' }}
            />

            <div className="relative mx-auto grid w-full max-w-[1920px] gap-12 px-6 md:px-12 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-16 xl:gap-20 xl:px-20 2xl:px-28">
                {/* Retrato */}
                <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none">
                    <Corners />
                    <RevealImage className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-[#0d0f0d]">
                        <Image
                            src={founder.portrait ?? founder.photo ?? ''}
                            alt={t('founder_photo_alt')}
                            fill
                            sizes="(max-width: 1024px) 460px, 40vw"
                            className="object-cover"
                        />
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/90 via-[#050505]/10 to-transparent" />
                    </RevealImage>

                    {/* Ficha sobre el retrato: motivo del área + cargo + ciudad */}
                    <motion.div
                        data-motion
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT}
                        variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, delay: 0.5, ease: EASE_OUT } } }}
                        data-scene-hover
                        className="absolute inset-x-4 bottom-4 z-[3] flex items-center gap-4 rounded-2xl border border-white/10 bg-[#050505]/75 p-3 pr-4 backdrop-blur-md md:inset-x-5 md:bottom-5"
                    >
                        <Motif kind={founder.motif} className="h-11 w-16 shrink-0 rounded-xl border border-[#a3e635]/20 bg-[#a3e635]/[0.04] p-1.5" />
                        <div className="min-w-0">
                            <p className="truncate font-mono text-[10px] uppercase tracking-[0.22em] text-[#a3e635] md:text-[11px]">{texts.role}</p>
                            <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-white/65 md:text-[13px]">
                                <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#a3e635]" strokeWidth={1.5} />
                                {t('location')}
                            </p>
                        </div>
                    </motion.div>
                </div>

                {/* Texto */}
                <div className="lg:col-span-7">
                    <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
                        <span className="h-px w-8 bg-[#a3e635]/60" />
                        {t('founder_tag')}
                    </p>
                    <h2
                        id="founder-name"
                        className={cn(
                            'font-bold uppercase tracking-tighter',
                            compact ? 'text-[clamp(2.5rem,7vw,5.5rem)]' : 'text-[clamp(2.75rem,8.4vw,7.5rem)]',
                            // Después del tamaño: tailwind-merge descarta un leading que va antes de text-*.
                            'leading-[0.86]',
                        )}
                    >
                        <RevealText text={first} className="block text-white" />
                        <RevealText text={rest.join(' ')} delay={0.1} className="block italic" pieceClassName="text-lime-gradient-display" />
                    </h2>
                    <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55 md:text-xs">
                        {texts.role} <span className="text-[#a3e635]">·</span> {texts.profession}
                    </p>

                    <motion.div
                        initial="hidden"
                        whileInView="visible"
                        viewport={VIEWPORT}
                        variants={{ visible: { transition: { staggerChildren: STAGGER.items * 1.5, delayChildren: 0.15 } } }}
                        className="mt-8 max-w-2xl"
                    >
                        {(compact ? bio.slice(0, 1) : bio).map((p, i) => (
                            <motion.p
                                key={p}
                                data-motion
                                variants={rise}
                                className={cn('text-[15px] leading-relaxed md:text-[17px]', i === 0 ? 'text-white/85' : 'mt-4 text-white/60')}
                            >
                                {p}
                            </motion.p>
                        ))}

                        <motion.figure data-motion variants={rise} className="relative mt-9 border-l-2 border-[#a3e635] pl-6 md:mt-10 md:pl-8">
                            <span aria-hidden="true" className="pointer-events-none absolute -top-7 left-4 select-none font-serif text-7xl leading-none text-[#a3e635]/25 md:left-6">
                                “
                            </span>
                            <blockquote className="text-[clamp(1.25rem,2.2vw,1.85rem)] font-semibold leading-snug tracking-tight text-white">
                                <p>{t('founder_quote')}</p>
                            </blockquote>
                            <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">— {founder.name}</figcaption>
                        </motion.figure>

                        <motion.div data-motion variants={rise} className="mt-10 flex flex-wrap items-center gap-3 md:gap-4">
                            <Magnetic strength={0.25}>
                                <a
                                    href={whatsappLink(t('founder_whatsapp_msg'))}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={t('founder_cta_label')}
                                    className="group inline-flex min-h-[48px] items-center gap-3 rounded-full bg-[#a3e635] py-2 pl-5 pr-6 text-[15px] font-bold text-[#050505] shadow-[0_0_32px_rgba(163,230,53,0.25)] transition-colors hover:bg-[#b9f25c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]"
                                >
                                    <MessageCircle aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
                                    {t('founder_cta')}
                                    <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </a>
                            </Magnetic>
                            {linkedin && (
                                <a
                                    href={linkedin.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={t('founder_linkedin_label')}
                                    className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-white/15 px-5 text-sm font-semibold text-white/85 transition-colors hover:border-[#a3e635]/60 hover:text-[#a3e635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]"
                                >
                                    <Linkedin aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                                    {t('founder_linkedin')}
                                </a>
                            )}
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

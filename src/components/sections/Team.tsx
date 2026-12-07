'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion, type Variants } from 'framer-motion';
import { Github, Globe, Instagram, Linkedin, Mail, MessageCircle, type LucideIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { whatsappLink } from '@/src/lib/site';
import { FOUNDER_ID, team, type TeamLink, type TeamMember } from '@/src/data/team';
import RevealText from '@/src/components/motion/RevealText';
import RevealImage from '@/src/components/motion/RevealImage';
import EntranceWords from '@/src/components/motion/EntranceWords';
import Motif from '@/src/components/team/Motif';
import FounderSpotlight from '@/src/components/about/FounderSpotlight';
import { DURATION, EASE_OUT, VIEWPORT } from '@/src/components/motion/constants';

/**
 * Equipo central (se usa en /about y en /team). Datos: src/data/team.ts + cargo/profesión en
 * messages → Team.members.
 * Composición editorial, sin filtros ni capas ocultas: todo (foto, cargo, profesión, motivo del
 * área y enlaces) está a la vista. Quien tiene retrato (Fabián, Tobías) va en tarjeta vertical
 * grande; el resto (Luis, Juan) en tarjeta horizontal. Las columnas van desfasadas en altura, así
 * que el peso se lee por composición y no como un organigrama.
 * En /team (`standalone`) el bloque de Julián (FounderSpotlight compacto) abre la sección.
 */

type Texts = { role: string; profession: string };

const LINK_ICONS: Record<TeamLink['kind'], LucideIcon> = {
    linkedin: Linkedin,
    github: Github,
    instagram: Instagram,
    website: Globe,
    whatsapp: MessageCircle,
    email: Mail,
};

const rise: Variants = {
    hidden: { opacity: 0, y: 28 },
    visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

function Links({ member }: { member: TeamMember }) {
    const t = useTranslations('Team');
    if (!member.links?.length) return null;
    return (
        <ul className="flex gap-2">
            {member.links.map((l) => {
                const Icon = LINK_ICONS[l.kind];
                const label = t(`link_labels.${l.kind}`, { name: member.name });
                return (
                    <li key={l.kind}>
                        <a
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={label}
                            title={label}
                            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:border-[#a3e635] hover:bg-[#a3e635] hover:text-[#050505] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                        >
                            <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                        </a>
                    </li>
                );
            })}
        </ul>
    );
}

/** Tarjeta vertical: retrato 4:5, nombre, cargo, profesión, motivo y enlaces. */
function PortraitCard({ member, texts, index }: { member: TeamMember; texts: Texts; index: number }) {
    const t = useTranslations('Team');
    return (
        <article data-scene-hover className="group">
            <div className="relative">
                <RevealImage delay={index * 0.12} className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#0d0f0d] transition-colors duration-500 group-hover:border-[#a3e635]/35">
                    <Image
                        src={member.portrait ?? member.photo ?? ''}
                        alt={t('photo_alt', { name: member.name, role: texts.role })}
                        fill
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 45vw, 30vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/70 via-transparent to-transparent" />
                </RevealImage>
                <Motif
                    kind={member.motif}
                    className="absolute bottom-3 right-3 z-[2] h-9 w-[54px] rounded-lg border border-white/10 bg-[#050505]/70 p-1 backdrop-blur-md md:bottom-4 md:right-4 md:h-11 md:w-16 md:rounded-xl md:p-1.5"
                />
            </div>
            <div className="mt-4 md:mt-5">
                <h3 className="text-lg font-bold leading-tight tracking-tight text-white sm:text-xl md:text-2xl lg:text-[1.75rem]">{member.name}</h3>
                <p className="mt-1.5 font-mono text-[10px] uppercase leading-snug tracking-[0.18em] text-[#a3e635] md:text-[11px]">{texts.role}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-white/60 md:text-sm">{texts.profession}</p>
                    <Links member={member} />
                </div>
            </div>
        </article>
    );
}

/** Tarjeta horizontal: foto cuadrada a la izquierda, datos y motivo a la derecha. */
function RowCard({ member, texts, index }: { member: TeamMember; texts: Texts; index: number }) {
    const t = useTranslations('Team');
    return (
        <article
            data-scene-hover
            className="group flex items-center gap-4 rounded-[1.25rem] border border-white/[0.08] bg-white/[0.02] p-3 transition-colors duration-500 hover:border-[#a3e635]/30 md:gap-5 md:p-4"
        >
            <RevealImage delay={index * 0.12} from="left" className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-[#0d0f0d] sm:w-28 md:w-32">
                {member.photo && (
                    <Image
                        src={member.photo}
                        alt={t('photo_alt', { name: member.name, role: texts.role })}
                        fill
                        sizes="128px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                )}
            </RevealImage>
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-base font-bold leading-tight tracking-tight text-white md:text-xl">{member.name}</h3>
                    <Motif kind={member.motif} className="-mt-0.5 h-7 w-[42px] shrink-0 md:h-9 md:w-[54px]" />
                </div>
                <p className="mt-1.5 font-mono text-[10px] uppercase leading-snug tracking-[0.16em] text-[#a3e635] md:text-[11px]">{texts.role}</p>
                <p className="mt-1.5 text-xs text-white/60 md:text-sm">{texts.profession}</p>
                {member.links?.length ? (
                    <div className="mt-2">
                        <Links member={member} />
                    </div>
                ) : null}
            </div>
        </article>
    );
}

/**
 * @param standalone En /team el título es la primera pantalla: h1 + entrada CSS (buen LCP) y el
 * bloque de Julián va antes del equipo.
 */
export default function Team({ standalone = false }: { standalone?: boolean }) {
    const t = useTranslations('Team');
    const texts = Object.fromEntries((t.raw('members') as ({ id: string } & Texts)[]).map((m) => [m.id, m])) as Record<string, Texts>;
    const crew = team.filter((m) => m.id !== FOUNDER_ID && texts[m.id]);
    const featured = crew.filter((m) => m.portrait);
    const rows = crew.filter((m) => !m.portrait);

    return (
        <section id="team" aria-labelledby="team-title" className={cn('relative overflow-hidden', standalone ? 'pb-24 pt-16 md:pb-32 md:pt-24' : 'py-24 md:py-32')} style={{ background: '#050505' }}>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(90%,1100px)] -translate-x-1/2"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.35), transparent)' }}
            />

            <div className="relative mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                {/* Encabezado */}
                <div className="mb-12 grid gap-6 md:mb-16 lg:grid-cols-12 lg:items-end lg:gap-8">
                    <div className="lg:col-span-7">
                        <span className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#a3e635]/20 bg-[#a3e635]/[0.05] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                            <span className="text-lime-gradient">{t('tag')}</span>
                        </span>
                        {standalone ? (
                            <h1 id="team-title" className="text-[clamp(3rem,9vw,8.5rem)] font-bold uppercase leading-[0.85] tracking-tighter">
                                <EntranceWords text={t('title_part1')} className="block text-white" />
                                <EntranceWords text={t('title_part2')} offset={1} className="block italic" pieceClassName="text-lime-gradient-display" />
                            </h1>
                        ) : (
                            <h2 id="team-title" className="text-[clamp(3rem,9vw,8.5rem)] font-bold uppercase leading-[0.85] tracking-tighter">
                                <RevealText text={t('title_part1')} className="block text-white" />
                                <RevealText text={t('title_part2')} delay={0.12} className="block italic" pieceClassName="text-lime-gradient-display" />
                            </h2>
                        )}
                    </div>
                    <p className="max-w-xl text-[clamp(1rem,1.3vw,1.15rem)] leading-relaxed text-white/65 lg:col-span-5">{t('subtitle')}</p>
                </div>
            </div>

            {/* En /team, Julián abre el equipo (mismo bloque que en /about, versión compacta) */}
            {standalone && <FounderSpotlight compact />}

            <div className="relative mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">

                {/* Composición: dos retratos desfasados + columna con las tarjetas horizontales */}
                <div className="grid gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-2 md:gap-x-5 lg:grid-cols-12 lg:gap-x-6">
                    <div className="grid grid-cols-2 gap-x-3 sm:gap-x-4 md:col-span-2 md:gap-x-5 lg:col-span-8 lg:gap-x-6">
                        {featured.map((m, i) => (
                            <motion.div
                                key={m.id}
                                data-motion
                                initial="hidden"
                                whileInView="visible"
                                viewport={VIEWPORT}
                                variants={rise}
                                className={cn(i % 2 === 1 && 'mt-10 md:mt-16 lg:mt-24')}
                            >
                                <PortraitCard member={m} texts={texts[m.id]} index={i} />
                            </motion.div>
                        ))}
                    </div>
                    <div className="flex flex-col justify-end gap-3 md:col-span-2 md:grid md:grid-cols-2 md:gap-5 lg:col-span-4 lg:flex lg:gap-4 lg:pb-24">
                        {rows.map((m, i) => (
                            <motion.div key={m.id} data-motion initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={rise}>
                                <RowCard member={m} texts={texts[m.id]} index={i} />
                            </motion.div>
                        ))}
                        {/* Unirse al equipo: una línea, sin tarjeta */}
                        <motion.p data-motion initial="hidden" whileInView="visible" viewport={VIEWPORT} variants={rise} className="mt-2 text-sm text-white/55 md:col-span-2 lg:mt-4">
                            {t('join_title')}{' '}
                            <a
                                href={whatsappLink(t('join_whatsapp_msg'))}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] items-center font-semibold text-[#a3e635] underline decoration-[#a3e635]/40 underline-offset-4 transition-colors hover:decoration-[#a3e635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                            >
                                {t('join_button')}
                            </a>
                        </motion.p>
                    </div>
                </div>
            </div>
        </section>
    );
}

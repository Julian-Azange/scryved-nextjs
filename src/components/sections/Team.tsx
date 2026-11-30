'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useSpring, type Variants } from 'framer-motion';
import { Linkedin, MessageCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { whatsappLink } from '@/src/lib/site';
import RevealText from '@/src/components/motion/RevealText';
import EntranceWords from '@/src/components/motion/EntranceWords';
import Magnetic from '@/src/components/motion/Magnetic';
import { DURATION, EASE_OUT, STAGGER, VIEWPORT } from '@/src/components/motion/constants';
import { useMotionProfile } from '@/src/components/motion/useMotionProfile';

/**
 * Equipo (se usa en /about y en /team).
 * - Liderazgo: CEO & Fundador, CO-CEO y CTO en tarjetas 4:5 con foto a sangre, escala de grises → color
 *   al pasar el cursor (solo en dispositivos con hover) e inclinación 3D que sigue al cursor (puntero fino).
 * - Resto: filtros por área (campo `area` de los mensajes, derivado del cargo) con animación de layout.
 * - Sin foto: avatar con iniciales y degradado de marca. Fotos en /assets/team/web (WebP recortado).
 * - Reduced motion: sin inclinación ni animaciones de layout (MotionConfig "user" + CSS [data-motion]).
 */

type Member = { id: string; name: string; role: string; profession: string; linkedin?: string; area?: string };

const LEADERS = ['julian', 'fabian', 'tobias'];
const WITH_PHOTO = new Set(['julian', 'fabian', 'tobias', 'luis', 'juan', 'orlando', 'cristian', 'hector', 'andres', 'daniel', 'alex', 'nicolas']);
const AREAS = ['all', 'web', 'mobile', 'fullstack', 'backend', 'data', 'marketing'] as const;
type Area = (typeof AREAS)[number];

const photo = (id: string, portrait = false) =>
    WITH_PHOTO.has(id) ? `/assets/team/web/${id}${portrait ? '-portrait' : ''}.webp` : null;

const initials = (name: string) =>
    name
        .split(' ')
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase();

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

// Escala de grises solo donde existe hover; en táctil las fotos van a color.
const PHOTO_TREATMENT =
    '[@media(hover:hover)]:grayscale [@media(hover:hover)]:contrast-[1.05] transition-[filter,transform] duration-700 ease-out group-hover:grayscale-0 group-focus-within:grayscale-0';

function LinkedInButton({ href, label, className }: { href: string; label: string; className?: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur-md transition-colors hover:border-[#a3e635] hover:bg-[#a3e635] hover:text-[#050505] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]',
                className,
            )}
        >
            <Linkedin aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
        </a>
    );
}

/* ─── Liderazgo ─── */
function LeaderCard({ member, alt, linkedinLabel }: { member: Member; alt: string; linkedinLabel: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const { reduce, finePointer } = useMotionProfile();
    const tilt = finePointer && !reduce;
    const rx = useSpring(0, { stiffness: 160, damping: 18, mass: 0.4 });
    const ry = useSpring(0, { stiffness: 160, damping: 18, mass: 0.4 });

    const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx.set(-py * 7);
        ry.set(px * 9);
    };
    const onLeave = () => {
        rx.set(0);
        ry.set(0);
    };
    const src = photo(member.id, true);

    return (
        <motion.div data-motion variants={fadeUp}>
            <motion.article
                ref={ref}
                onPointerMove={tilt ? onMove : undefined}
                onPointerLeave={tilt ? onLeave : undefined}
                style={tilt ? { rotateX: rx, rotateY: ry, transformPerspective: 1000 } : undefined}
                className="group relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-[#0d0f0d]"
            >
                {src ? (
                    <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={cn('object-cover group-hover:scale-[1.03]', PHOTO_TREATMENT)}
                    />
                ) : (
                    <InitialsAvatar name={member.name} className="absolute inset-0 text-7xl" />
                )}
                {/* Degradado inferior para leer el texto + luz lima en el borde al pasar el cursor */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent" />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[1.75rem] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(163,230,53,0.45), inset 0 -80px 120px -60px rgba(163,230,53,0.25)' }}
                />

                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-7">
                    <div className="min-w-0">
                        <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em]">
                            <span className="text-lime-gradient">{member.role}</span>
                        </p>
                        <h3 className="text-[clamp(1.75rem,2.6vw,2.6rem)] font-bold leading-[0.95] tracking-tighter text-white">{member.name}</h3>
                        <p className="mt-2 text-sm font-medium text-white/60">{member.profession}</p>
                    </div>
                    {member.linkedin && <LinkedInButton href={member.linkedin} label={linkedinLabel} />}
                </div>
            </motion.article>
        </motion.div>
    );
}

/* ─── Avatar con iniciales (integrantes sin foto) ─── */
function InitialsAvatar({ name, className }: { name: string; className?: string }) {
    return (
        <div
            role="img"
            aria-label={name}
            className={cn('flex items-center justify-center font-bold tracking-tighter text-[#050505]', className)}
            style={{
                background:
                    'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.35), transparent 45%), linear-gradient(150deg, #b9f25c 0%, #a3e635 40%, #4d7c0f 100%)',
            }}
        >
            <span aria-hidden="true">{initials(name)}</span>
        </div>
    );
}

/* ─── Resto del equipo ─── */
function MemberCard({ member, alt, linkedinLabel }: { member: Member; alt: string; linkedinLabel: string }) {
    const src = photo(member.id);
    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] transition-colors duration-500 hover:border-[#a3e635]/30 focus-within:border-[#a3e635]/30">
            <div className="relative aspect-square overflow-hidden">
                {src ? (
                    <Image src={src} alt={alt} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw" className={cn('object-cover', PHOTO_TREATMENT)} />
                ) : (
                    <InitialsAvatar name={member.name} className="absolute inset-0 text-5xl" />
                )}
                {member.linkedin && <LinkedInButton href={member.linkedin} label={linkedinLabel} className="absolute right-3 top-3 h-9 w-9" />}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-4 md:p-5">
                <h4 className="text-base font-bold leading-tight tracking-tight text-white md:text-lg">{member.name}</h4>
                <p className="text-[11px] font-semibold uppercase leading-snug tracking-[0.12em]">
                    <span className="text-lime-gradient">{member.role}</span>
                </p>
                <p className="mt-auto pt-2 text-xs text-white/55">{member.profession}</p>
            </div>
        </article>
    );
}

function JoinCard({ title, subtitle, cta, href }: { title: string; subtitle: string; cta: string; href: string }) {
    return (
        <div className="relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-[#a3e635]/35 bg-[#a3e635]/[0.03] p-5 md:p-6">
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.18), transparent 65%)' }}
            />
            <div className="relative">
                <h4 className="text-lg font-bold leading-tight tracking-tight text-white md:text-xl">{title}</h4>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{subtitle}</p>
            </div>
            <Magnetic strength={0.2} className="relative mt-6 self-start">
                <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-sm font-bold text-[#050505] shadow-[0_0_24px_rgba(163,230,53,0.25)] transition-colors hover:bg-[#b9f25c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                >
                    <MessageCircle aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                    {cta}
                </a>
            </Magnetic>
        </div>
    );
}

/**
 * @param standalone En /team el título es la primera pantalla: se usa h1 y la entrada CSS
 * (EntranceWords, pintada desde el servidor → no retrasa el LCP). En /about es un h2 con RevealText.
 */
export default function Team({ standalone = false }: { standalone?: boolean }) {
    const t = useTranslations('Team');
    const members = t.raw('members') as Member[];
    const [area, setArea] = useState<Area>('all');

    const leaders = LEADERS.map((id) => members.find((m) => m.id === id)).filter(Boolean) as Member[];
    const crew = members.filter((m) => !LEADERS.includes(m.id));
    const counts: Record<string, number> = { all: crew.length };
    crew.forEach((m) => {
        if (m.area) counts[m.area] = (counts[m.area] ?? 0) + 1;
    });
    const visible = area === 'all' ? crew : crew.filter((m) => m.area === area);

    const alt = (m: Member) => t('photo_alt', { name: m.name, role: m.role });
    const liLabel = (m: Member) => t('linkedin_label', { name: m.name });

    return (
        <section id="team" className="relative overflow-hidden py-24 md:py-32" style={{ background: '#050505' }}>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(90%,1100px)] -translate-x-1/2"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.35), transparent)' }}
            />
            <div className="relative mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                {/* Encabezado */}
                <div className="mb-14 grid gap-8 md:mb-20 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <span className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#a3e635]/20 bg-[#a3e635]/[0.05] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                            <span className="text-lime-gradient">{t('tag')}</span>
                        </span>
                        {standalone ? (
                            <h1 className="text-[clamp(3rem,9vw,9.5rem)] font-bold uppercase leading-[0.85] tracking-tighter">
                                <EntranceWords text={t('title_part1')} className="block text-white" />
                                <EntranceWords text={t('title_part2')} offset={1} className="block italic" pieceClassName="text-lime-gradient-display" />
                            </h1>
                        ) : (
                            <h2 className="text-[clamp(3rem,9vw,9.5rem)] font-bold uppercase leading-[0.85] tracking-tighter">
                                <RevealText text={t('title_part1')} className="block text-white" />
                                <RevealText text={t('title_part2')} delay={0.12} className="block italic" pieceClassName="text-lime-gradient-display" />
                            </h2>
                        )}
                    </div>
                    <p className="max-w-xl text-[clamp(1rem,1.3vw,1.15rem)] leading-relaxed text-white/55 lg:col-span-5">{t('subtitle')}</p>
                </div>

                {/* Liderazgo */}
                <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                    <span className="h-px w-8 bg-[#a3e635]/60" />
                    {t('leadership_tag')}
                </p>
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT}
                    variants={{ visible: { transition: { staggerChildren: STAGGER.items * 1.5 } } }}
                    className="mb-20 grid gap-4 md:mb-28 md:grid-cols-3 lg:gap-5"
                >
                    {leaders.map((m) => (
                        <LeaderCard key={m.id} member={m} alt={alt(m)} linkedinLabel={liLabel(m)} />
                    ))}
                </motion.div>

                {/* Resto del equipo con filtros */}
                <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                    <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                        <span className="h-px w-8 bg-[#a3e635]/60" />
                        {t('crew_tag')}
                    </p>
                    <div role="group" aria-label={t('filters_label')} className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0 [scrollbar-width:none]">
                        <LayoutGroup id="team-filters">
                            <div className="flex w-max gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] p-1.5">
                                {AREAS.filter((a) => counts[a]).map((a) => {
                                    const active = a === area;
                                    return (
                                        <button
                                            key={a}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setArea(a)}
                                            className={cn(
                                                'relative whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635] md:text-[13px]',
                                                active ? 'text-[#050505]' : 'text-white/60 hover:text-white',
                                            )}
                                        >
                                            {active && (
                                                <motion.span
                                                    layoutId="team-filter-pill"
                                                    className="absolute inset-0 rounded-full bg-[#a3e635]"
                                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                                />
                                            )}
                                            <span className="relative">
                                                {t(`filters.${a}`)}
                                                <span className={cn('ml-1.5 tabular-nums', active ? 'text-[#050505]/70' : 'text-white/50')}>{counts[a]}</span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </LayoutGroup>
                    </div>
                </div>

                <MotionConfig reducedMotion="user">
                    <motion.ul layout className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
                        <AnimatePresence mode="popLayout" initial={false}>
                            {visible.map((m) => (
                                <motion.li
                                    key={m.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.94 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.94 }}
                                    transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                                >
                                    <MemberCard member={m} alt={alt(m)} linkedinLabel={liLabel(m)} />
                                </motion.li>
                            ))}
                            <motion.li key="join" layout transition={{ duration: DURATION.fast, ease: EASE_OUT }} className="col-span-2 sm:col-span-1">
                                <JoinCard
                                    title={t('join_title')}
                                    subtitle={t('join_subtitle')}
                                    cta={t('join_button')}
                                    href={whatsappLink(t('join_whatsapp_msg'))}
                                />
                            </motion.li>
                        </AnimatePresence>
                    </motion.ul>
                </MotionConfig>
            </div>
        </section>
    );
}

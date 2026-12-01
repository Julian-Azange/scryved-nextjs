'use client';

import { useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { AnimatePresence, LayoutGroup, MotionConfig, motion, type Variants } from 'framer-motion';
import { Github, Globe, Instagram, Linkedin, Mail, MessageCircle, Plus, X, type LucideIcon } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { whatsappLink } from '@/src/lib/site';
import { team, LEADERSHIP_COUNT, type TeamArea, type TeamLink, type TeamMember } from '@/src/data/team';
import RevealText from '@/src/components/motion/RevealText';
import EntranceWords from '@/src/components/motion/EntranceWords';
import Magnetic from '@/src/components/motion/Magnetic';
import Motif from '@/src/components/team/Motif';
import { DURATION, EASE_OUT, STAGGER, VIEWPORT } from '@/src/components/motion/constants';
import { useMotionProfile } from '@/src/components/motion/useMotionProfile';

/**
 * Equipo (se usa en /about y en /team). Datos: src/data/team.ts (+ cargo/profesión en los mensajes).
 * - Fotos siempre a color. Inclinación 3D sutil (≤ 6°) con puntero fino; nada en táctil ni con reduced motion.
 * - Capa de detalle: hover o foco en escritorio, toque en móvil (botón con aria-expanded). Muestra un
 *   motivo animado según el cargo y el cargo; enlaces SOLO para los 3 primeros integrantes.
 * - Resto del equipo con filtros por área (animación de layout).
 */

type Texts = { role: string; profession: string };
type Area = 'all' | Exclude<TeamArea, 'leadership'>;
const AREAS: Area[] = ['all', 'web', 'mobile', 'fullstack', 'backend', 'data', 'marketing', 'design'];
const MAX_TILT = 6;

const LINK_ICONS: Record<TeamLink['kind'], LucideIcon> = {
    linkedin: Linkedin,
    github: Github,
    instagram: Instagram,
    website: Globe,
    whatsapp: MessageCircle,
    email: Mail,
};

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE_OUT } },
};

const initials = (name: string) =>
    name
        .split(' ')
        .slice(0, 2)
        .map((p) => p[0])
        .join('')
        .toUpperCase();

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

/** Tarjeta de integrante (liderazgo o resto) con inclinación 3D y capa de detalle. */
function TeamCard({
    member,
    texts,
    variant,
    withLinks,
}: {
    member: TeamMember;
    texts: Texts;
    variant: 'leader' | 'member';
    withLinks: boolean;
}) {
    const t = useTranslations('Team');
    const [open, setOpen] = useState(false);
    // La capa (motivo, cargo, enlaces) se monta la primera vez que va a mostrarse: menos DOM en la carga.
    const [armed, setArmed] = useState(false);
    const arm = () => {
        if (!armed) setArmed(true);
    };
    const layerId = useId();
    const ref = useRef<HTMLElement>(null);
    const { reduce, finePointer } = useMotionProfile();
    const tilt = finePointer && !reduce;

    // Inclinación por variables CSS (transición en globals.css): sin resortes ni re-render.
    const onMove = (e: React.PointerEvent<HTMLElement>) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--rx', `${(-py * MAX_TILT).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(px * MAX_TILT).toFixed(2)}deg`);
    };
    const onLeave = () => {
        ref.current?.style.setProperty('--rx', '0deg');
        ref.current?.style.setProperty('--ry', '0deg');
    };

    const leader = variant === 'leader';
    const src = leader ? (member.portrait ?? member.photo) : member.photo;
    const links = withLinks ? (member.links ?? []) : [];
    const alt = t('photo_alt', { name: member.name, role: texts.role });

    return (
        <article
            ref={ref}
            data-open={open}
            onPointerEnter={arm}
            onFocusCapture={arm}
            onPointerMove={tilt ? onMove : undefined}
            onPointerLeave={tilt ? onLeave : undefined}
            className={cn(
                'tcard group relative overflow-hidden border border-white/[0.08] bg-[#0d0f0d]',
                leader ? 'aspect-[4/5] rounded-[1.75rem]' : 'flex h-full flex-col rounded-2xl',
            )}
        >
            {/* Foto (siempre a color) */}
            <div className={cn('overflow-hidden', leader ? 'absolute inset-0' : 'relative aspect-square')}>
                {src ? (
                    <Image
                        src={src}
                        alt={alt}
                        fill
                        sizes={leader ? '(max-width: 768px) 100vw, 33vw' : '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw'}
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                ) : (
                    <InitialsAvatar name={member.name} className={cn('absolute inset-0', leader ? 'text-7xl' : 'text-5xl')} />
                )}
                {leader && <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/35 to-transparent" />}
            </div>

            {/* Texto base */}
            {leader ? (
                <div className="tcard-info absolute inset-x-0 bottom-0 z-[1] p-6 md:p-7">
                    <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.25em]">
                        <span className="text-lime-gradient">{texts.role}</span>
                    </p>
                    <h3 className="text-[clamp(1.75rem,2.6vw,2.6rem)] font-bold leading-[0.95] tracking-tighter text-white">{member.name}</h3>
                    <p className="mt-2 text-sm font-medium text-white/75">{texts.profession}</p>
                </div>
            ) : (
                <div className="tcard-info flex flex-1 flex-col gap-1 p-4 md:p-5">
                    <h4 className="text-base font-bold leading-tight tracking-tight text-white md:text-lg">{member.name}</h4>
                    <p className="text-[11px] font-semibold uppercase leading-snug tracking-[0.12em]">
                        <span className="text-lime-gradient">{texts.role}</span>
                    </p>
                    <p className="mt-auto pt-2 text-xs text-white/60">{texts.profession}</p>
                </div>
            )}

            {/* Botón de detalle: en táctil abre/cierra la capa con un toque; con teclado, Enter/Espacio */}
            <button
                type="button"
                aria-expanded={open}
                aria-controls={layerId}
                aria-label={t(open ? 'details_close' : 'details_open', { name: member.name })}
                onClick={() => {
                    arm();
                    setOpen((v) => !v);
                }}
                className={cn(
                    'absolute z-[4] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#050505]/70 text-white backdrop-blur-md transition-colors hover:border-[#a3e635] hover:text-[#a3e635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]',
                    leader ? 'right-4 top-4' : 'right-3 top-3',
                )}
            >
                {open ? <X aria-hidden="true" className="h-4 w-4" /> : <Plus aria-hidden="true" className="h-4 w-4" />}
            </button>

            {/* Capa de detalle: motivo animado + cargo (+ enlaces solo para los 3 primeros) */}
            <div id={layerId} className="tcard-layer absolute inset-0 z-[3] flex flex-col justify-between bg-[#050505]/[0.93] p-5 md:p-6">
                {/* Contenido montado al armar la tarjeta (hover, foco o toque): menos DOM en la carga. */}
                {armed && (
                    <>
                        <div className="flex flex-1 items-center justify-center">
                            <Motif kind={member.motif} className={cn(leader ? 'h-28 w-40 md:h-32 md:w-48' : 'h-16 w-24 md:h-20 md:w-28')} />
                        </div>
                        <div>
                            <p className={cn('font-bold leading-tight tracking-tight text-white', leader ? 'text-2xl' : 'text-sm md:text-base')}>{member.name}</p>
                            <p className={cn('mt-1 font-mono uppercase tracking-[0.15em] text-[#a3e635]', leader ? 'text-xs' : 'text-[10px]')}>{texts.role}</p>
                            {links.length > 0 && (
                                <ul className="mt-4 flex flex-wrap gap-2">
                                    {links.map((l) => {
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
                                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#a3e635]/40 text-[#a3e635] transition-colors hover:bg-[#a3e635] hover:text-[#050505] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]"
                                                >
                                                    <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </>
                )}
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
                <p className="mt-2 text-sm leading-relaxed text-white/65">{subtitle}</p>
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
 * @param standalone En /team el título es la primera pantalla: h1 + entrada CSS (buen LCP).
 * @param afterLeaders Contenido justo debajo de las 3 tarjetas principales (p. ej. el aliado estratégico).
 */
export default function Team({ standalone = false, afterLeaders }: { standalone?: boolean; afterLeaders?: React.ReactNode }) {
    const t = useTranslations('Team');
    const texts = Object.fromEntries((t.raw('members') as ({ id: string } & Texts)[]).map((m) => [m.id, m])) as Record<string, Texts>;
    const [area, setArea] = useState<Area>('all');

    const leaders = team.slice(0, LEADERSHIP_COUNT);
    const crew = team.slice(LEADERSHIP_COUNT).filter((m) => texts[m.id]);
    const counts: Record<string, number> = { all: crew.length };
    crew.forEach((m) => {
        counts[m.area] = (counts[m.area] ?? 0) + 1;
    });
    const visible = area === 'all' ? crew : crew.filter((m) => m.area === area);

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
                    <p className="max-w-xl text-[clamp(1rem,1.3vw,1.15rem)] leading-relaxed text-white/65 lg:col-span-5">{t('subtitle')}</p>
                </div>

                {/* Liderazgo */}
                <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
                    <span className="h-px w-8 bg-[#a3e635]/60" />
                    {t('leadership_tag')}
                </p>
                <motion.div
                    initial="hidden"
                    whileInView="visible"
                    viewport={VIEWPORT}
                    variants={{ visible: { transition: { staggerChildren: STAGGER.items * 1.5 } } }}
                    className="grid gap-4 md:grid-cols-3 lg:gap-5"
                >
                    {leaders.map((m) => (
                        <motion.div key={m.id} data-motion variants={fadeUp}>
                            <TeamCard member={m} texts={texts[m.id]} variant="leader" withLinks />
                        </motion.div>
                    ))}
                </motion.div>

                {afterLeaders ? <div className="mt-10 md:mt-14">{afterLeaders}</div> : null}

                {/* Resto del equipo con filtros */}
                <div className="mb-8 mt-20 flex flex-col gap-5 md:mt-28 md:flex-row md:items-end md:justify-between">
                    <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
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
                                                active ? 'text-[#050505]' : 'text-white/70 hover:text-white',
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
                                                <span className={cn('ml-1.5 tabular-nums', active ? 'text-[#050505]/70' : 'text-white/55')}>{counts[a]}</span>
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
                                    <TeamCard member={m} texts={texts[m.id]} variant="member" withLinks={false} />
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

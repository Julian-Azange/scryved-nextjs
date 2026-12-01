'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, type MotionValue } from 'framer-motion';
import { ArrowUpRight, Maximize2, Sparkles } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import type { FeaturedProject } from '@/src/data/projects';
import { BrowserFrame, PhoneFrame } from './Frames';
import RevealImage from '@/src/components/motion/RevealImage';
import Parallax from '@/src/components/motion/Parallax';
import { EASE_OUT } from '@/src/components/motion/constants';
import NewBadge from '@/src/components/promo/NewBadge';
import ColombiaFlag from '@/src/components/icons/ColombiaFlag';
import PeruFlag from '@/src/components/icons/PeruFlag';

export type FeaturedText = {
    id: string;
    title: string;
    category: string;
    tagline: string;
    description: string;
    features: string[];
    chip: string;
    scope: string;
    location: string;
};

type Labels = { live: string; viewCase: string; visit: string };

type Props = {
    project: FeaturedProject;
    text: FeaturedText;
    index: number;
    labels: Labels;
    onOpen: () => void;
};

/** Desplazamiento suave de una capa según la posición del cursor. */
function useLayer(mx: MotionValue<number>, my: MotionValue<number>, depth: number) {
    const x = useTransform(mx, (v) => v * depth);
    const y = useTransform(my, (v) => v * depth * 0.7);
    return { x, y };
}

export default function FeaturedCard({ project, text, index, labels, onOpen }: Props) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const rawX = useMotionValue(0);
    const rawY = useMotionValue(0);
    const mx = useSpring(rawX, { stiffness: 120, damping: 18, mass: 0.4 });
    const my = useSpring(rawY, { stiffness: 120, damping: 18, mass: 0.4 });

    const back = useLayer(mx, my, -10);
    const main = useLayer(mx, my, 12);
    const phone = useLayer(mx, my, 26);
    const chip = useLayer(mx, my, 34);

    const dark = project.tone === 'dark';
    const full = project.layout === 'full';
    const Flag = project.flag === 'pe' ? PeruFlag : ColombiaFlag;

    const handleMove = (e: React.PointerEvent<HTMLElement>) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--spot-x', `${px * 100}%`);
        el.style.setProperty('--spot-y', `${py * 100}%`);
        if (!reduce) {
            rawX.set(px - 0.5);
            rawY.set(py - 0.5);
        }
    };

    const handleLeave = () => {
        rawX.set(0);
        rawY.set(0);
    };

    return (
        <motion.article
            ref={ref}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: (index % 2) * 0.08, ease: EASE_OUT }}
            className={cn(
                'group relative isolate overflow-hidden rounded-[1.75rem] md:rounded-[2.25rem] border',
                dark ? 'border-white/[0.07]' : 'border-black/[0.06]',
                full ? 'lg:col-span-12' : project.layout === 'wide' ? 'lg:col-span-7' : 'lg:col-span-5',
            )}
            style={{ background: project.background }}
        >
            {/* Luz que sigue al cursor */}
            <div
                className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                    background: `radial-gradient(520px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${project.accent}26, transparent 60%)`,
                }}
            />
            {/* Textura de puntos */}
            <div
                className="pointer-events-none absolute inset-0 z-0 opacity-[0.35]"
                style={{
                    backgroundImage: `radial-gradient(${dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)'} 1px, transparent 1px)`,
                    backgroundSize: '22px 22px',
                    maskImage: 'linear-gradient(to bottom, black, transparent 75%)',
                }}
            />

            <div className={cn('relative z-10 flex h-full', full ? 'flex-col lg:flex-row' : 'flex-col')}>
                {/* ─── Texto ─── */}
                <div className={cn('relative z-20 flex flex-col p-6 sm:p-8 md:p-10', full && 'lg:w-[40%] lg:justify-between lg:py-12')}>
                    <div>
                        <div className="mb-6 flex items-center justify-between gap-4">
                            <a
                                href={project.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                    'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] md:text-[11px] font-mono tracking-wide transition-colors',
                                    dark ? 'border-white/10 bg-black/30 text-white/70 hover:text-white' : 'border-black/10 bg-white/60 text-black/60 hover:text-black',
                                )}
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a3e635] opacity-60" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#a3e635]" />
                                </span>
                                <span className="uppercase tracking-[0.18em]">{labels.live}</span>
                                <span className="opacity-40">·</span>
                                {project.domain}
                            </a>
                            <span className="flex items-center gap-3">
                                {project.id === 'antojo' && <NewBadge medium="portafolio" />}
                                <span
                                    className={cn('font-mono text-xs md:text-sm tracking-widest', dark ? 'text-white/25' : 'text-black/25')}
                                >
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                            </span>
                        </div>

                        <p
                            className="mb-2 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.22em]"
                            style={{ color: project.accent === '#e8e8e8' ? '#a3e635' : project.accent }}
                        >
                            {text.category}
                        </p>
                        <h3
                            className={cn(
                                'font-black tracking-tighter leading-[0.9] mb-3',
                                full ? 'text-5xl md:text-6xl lg:text-7xl' : 'text-4xl md:text-5xl',
                                dark ? 'text-white' : 'text-[#111]',
                            )}
                        >
                            {text.title}
                        </h3>
                        <p className={cn('flex items-center gap-2 text-xs md:text-sm font-medium mb-4', dark ? 'text-white/50' : 'text-black/55')}>
                            <Flag className="h-3 w-[18px] rounded-[2px] shrink-0" />
                            {text.tagline}
                        </p>
                        <p className={cn('max-w-xl text-sm md:text-[15px] leading-relaxed', dark ? 'text-white/55' : 'text-black/60')}>
                            {text.description}
                        </p>

                        <ul className="mt-5 flex flex-wrap gap-2">
                            {text.features.slice(0, full ? 4 : 3).map((f) => (
                                <li
                                    key={f}
                                    className={cn(
                                        'rounded-full border px-3 py-1 text-[11px] md:text-xs font-medium',
                                        dark ? 'border-white/10 bg-white/[0.04] text-white/70' : 'border-black/[0.08] bg-white/55 text-black/65',
                                    )}
                                >
                                    {f}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={onOpen}
                            className={cn(
                                'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs md:text-sm font-bold uppercase tracking-wide transition-all duration-300 hover:gap-3',
                                dark
                                    ? 'bg-[#a3e635] text-[#050505] shadow-[0_0_24px_rgba(163,230,53,0.25)] hover:bg-[#b5f04a]'
                                    : 'bg-[#0a0a0a] text-white hover:bg-black',
                            )}
                        >
                            <Maximize2 className={cn('h-3.5 w-3.5', !dark && 'text-[#a3e635]')} />
                            {labels.viewCase}
                        </button>
                        <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                                'inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-xs md:text-sm font-semibold transition-colors',
                                dark ? 'border-white/15 text-white/80 hover:bg-white/10' : 'border-black/15 text-black/75 hover:bg-black/5',
                            )}
                        >
                            {labels.visit}
                            <ArrowUpRight className="h-4 w-4" />
                        </a>
                    </div>
                </div>

                {/* ─── Escenario con capturas ─── */}
                <div
                    className={cn(
                        'relative w-full',
                        full ? 'h-[300px] sm:h-[380px] lg:h-auto lg:min-h-[520px] lg:w-[60%]' : 'flex-1 min-h-[300px] sm:min-h-[380px] md:min-h-[420px]',
                    )}
                    aria-hidden="true"
                >
                    {project.secondary && (
                        <motion.div
                            style={{ x: back.x, y: back.y }}
                            className={cn(
                                'absolute opacity-80 transition-transform duration-700 group-hover:-rotate-[5deg]',
                                full ? 'left-[4%] top-[6%] w-[52%] -rotate-[4deg]' : 'left-[5%] top-0 w-[58%] -rotate-[4deg]',
                            )}
                        >
                            <Parallax offset={18}>
                                <BrowserFrame src={project.secondary} alt="" tone={project.tone} sizes="(max-width: 768px) 60vw, 30vw" />
                            </Parallax>
                        </motion.div>
                    )}

                    <motion.div
                        style={{ x: main.x, y: main.y }}
                        className={cn(
                            'absolute transition-transform duration-700 ease-out group-hover:-translate-y-2',
                            full ? 'left-[16%] bottom-[-6%] w-[74%] lg:bottom-[-4%]' : 'left-[12%] top-[56px] md:top-[64px] w-[80%] md:w-[78%]',
                        )}
                    >
                        <RevealImage delay={0.1 + (index % 2) * 0.08}>
                            <BrowserFrame src={project.desktop} alt={text.title} tone={project.tone} domain={project.domain} />
                        </RevealImage>
                    </motion.div>

                    {project.mobile && (
                        <motion.div
                            style={{ x: phone.x, y: phone.y }}
                            className={cn(
                                'absolute transition-transform duration-700 ease-out group-hover:-translate-y-4 group-hover:rotate-[2deg]',
                                full ? 'right-[4%] bottom-[4%] w-[22%] max-w-[190px]' : 'right-[4%] top-[110px] md:top-[130px] w-[27%] max-w-[170px]',
                            )}
                        >
                            <Parallax offset={36}>
                                <PhoneFrame src={project.mobile} alt="" />
                            </Parallax>
                        </motion.div>
                    )}

                    <motion.div
                        style={{ x: chip.x, y: chip.y }}
                        className={cn('absolute z-10', full ? 'right-[8%] top-[8%]' : 'right-[6%] top-[18px]')}
                    >
                        <div
                            className={cn(
                                'flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-[11px] md:text-xs font-semibold shadow-xl backdrop-blur-md',
                                dark ? 'border-white/10 bg-black/60 text-white' : 'border-black/5 bg-white/85 text-[#111]',
                            )}
                            style={{ animation: 'portfolio-float 6s ease-in-out infinite' }}
                        >
                            <span
                                className="flex h-6 w-6 items-center justify-center rounded-full"
                                style={{ background: `${project.accent}22`, color: project.accent === '#e8e8e8' ? '#a3e635' : project.accent }}
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                            </span>
                            {text.chip}
                        </div>
                    </motion.div>

                    {/* Desvanecido inferior */}
                    <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
                        style={{
                            background: `linear-gradient(to top, ${dark ? 'rgba(5,5,5,0.55)' : 'rgba(255,255,255,0.35)'}, transparent)`,
                        }}
                    />
                </div>
            </div>
        </motion.article>
    );
}

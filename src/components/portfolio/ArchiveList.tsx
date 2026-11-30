'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { ArchiveProject } from '@/src/data/projects';
import ColombiaFlag from '@/src/components/icons/ColombiaFlag';
import PeruFlag from '@/src/components/icons/PeruFlag';

export type ArchiveText = { id: string; title: string; category: string; description: string; location: string };

type Props = {
    items: { project: ArchiveProject; text: ArchiveText }[];
    onOpen: (id: string) => void;
    liveLabel: string;
};

/** Lista de proyectos anteriores con vista previa flotante que sigue al cursor. */
export default function ArchiveList({ items, onOpen, liveLabel }: Props) {
    const box = useRef<HTMLDivElement>(null);
    const [hovered, setHovered] = useState<string | null>(null);
    const x = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });
    const y = useSpring(useMotionValue(0), { stiffness: 300, damping: 30 });

    const onMove = (e: React.PointerEvent) => {
        const r = box.current?.getBoundingClientRect();
        if (!r) return;
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
    };

    const preview = items.find((i) => i.project.id === hovered)?.project.thumbnail;

    return (
        <div ref={box} className="relative" onPointerMove={onMove} onPointerLeave={() => setHovered(null)}>
            <ul className="border-t border-white/[0.07]">
                {items.map(({ project, text }, i) => {
                    const Flag = project.flag === 'pe' ? PeruFlag : ColombiaFlag;
                    return (
                        <li key={project.id}>
                            <button
                                type="button"
                                onClick={() => onOpen(project.id)}
                                onPointerEnter={() => setHovered(project.id)}
                                onFocus={() => setHovered(project.id)}
                                onBlur={() => setHovered(null)}
                                className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-white/[0.07] py-5 text-left transition-colors hover:bg-white/[0.02] md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.1fr)_9.5rem] lg:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.1fr)_15rem] md:gap-8 md:py-6"
                            >
                                <span className="font-mono text-[11px] text-white/25">{String(i + 1).padStart(2, '0')}</span>
                                <span className="min-w-0">
                                    <span className="block truncate text-xl font-bold tracking-tight text-white/85 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white md:text-3xl">
                                        {text.title}
                                    </span>
                                    <span className="mt-1 block truncate text-xs text-white/35 md:hidden">{text.category}</span>
                                </span>
                                <span className="hidden min-w-0 md:block">
                                    <span className="text-lime-gradient block truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a3e635]/70">{text.category}</span>
                                    <span className="mt-1 block truncate text-sm text-white/35">{text.description}</span>
                                </span>
                                <span className="flex items-center justify-end gap-3">
                                    <span className="hidden items-center gap-1.5 rounded-full border border-[#a3e635]/20 bg-[#a3e635]/5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest text-[#a3e635] lg:flex">
                                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#a3e635]" />
                                        {liveLabel}
                                    </span>
                                    <span className="hidden items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-white/30 sm:flex">
                                        <Flag className="h-2.5 w-4 rounded-[2px]" />
                                        {text.location}
                                    </span>
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/50 transition-all duration-300 group-hover:border-[#a3e635] group-hover:bg-[#a3e635] group-hover:text-black">
                                        <ArrowUpRight className="h-4 w-4" />
                                    </span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>

            {/* Vista previa flotante (solo con puntero fino) */}
            <motion.div
                className="pointer-events-none absolute left-0 top-0 z-20 hidden [@media(hover:hover)]:block"
                style={{ x, y, translateX: '-50%', translateY: '-115%' }}
            >
                <AnimatePresence>
                    {preview && (
                        <motion.div
                            key={preview}
                            initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
                            animate={{ opacity: 1, scale: 1, rotate: -2 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.25 }}
                            className="relative h-[170px] w-[280px] overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0d] shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
                        >
                            <Image src={preview} alt="" fill sizes="280px" className="object-contain p-2" />
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

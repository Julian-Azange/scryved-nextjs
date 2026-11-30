'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { whatsappLink } from '@/src/lib/site';
import ColombiaFlag from '@/src/components/icons/ColombiaFlag';
import PeruFlag from '@/src/components/icons/PeruFlag';

export type CaseData = {
    id: string;
    title: string;
    category: string;
    tagline?: string;
    description: string;
    features?: string[];
    scope?: string;
    location: string;
    flag: 'co' | 'pe';
    url: string;
    accent: string;
    gallery: string[];
};

type Labels = {
    close: string;
    visit: string;
    keyFeatures: string;
    scope: string;
    wantSimilar: string;
    wantSimilarMsg: string;
    prev: string;
    next: string;
};

type Props = { data: CaseData | null; labels: Labels; onClose: () => void };

/** Las capturas móviles son verticales: se muestran centradas, sin recortar. */
const isPortrait = (src: string) => /movil|portal-movil|\/mockups\//.test(src);

export default function CaseModal({ data, labels, onClose }: Props) {
    // El índice se guarda junto al id del caso: al abrir otro proyecto vuelve a la primera imagen.
    const [view, setView] = useState<{ id: string | null; index: number }>({ id: null, index: 0 });
    const thumbs = useRef<HTMLDivElement>(null);
    const total = data?.gallery.length ?? 0;
    const active = view.id === data?.id ? view.index : 0;
    const setActive = useCallback((index: number) => setView({ id: data?.id ?? null, index }), [data?.id]);

    const go = useCallback(
        (dir: 1 | -1) => setActive(total ? (active + dir + total) % total : 0),
        [total, active, setActive],
    );

    useEffect(() => {
        if (!data) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') go(1);
            if (e.key === 'ArrowLeft') go(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [data, go, onClose]);

    useEffect(() => {
        const el = thumbs.current?.children[active] as HTMLElement | undefined;
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }, [active]);

    const Flag = data?.flag === 'pe' ? PeruFlag : ColombiaFlag;
    const current = data?.gallery[active];

    return (
        <AnimatePresence>
            {data && (
                <motion.div
                    key="case-modal"
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-xl sm:p-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    role="dialog"
                    aria-modal="true"
                    aria-label={data.title}
                >
                    <motion.div
                        className="relative flex max-h-[94vh] w-full max-w-[1400px] flex-col overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#0a0a0a] md:rounded-[2rem]"
                        initial={{ y: 24, scale: 0.98, opacity: 0 }}
                        animate={{ y: 0, scale: 1, opacity: 1 }}
                        exit={{ y: 24, scale: 0.98, opacity: 0 }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Barra superior */}
                        <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/5 px-4 sm:px-6">
                            <div className="flex items-center gap-3 min-w-0">
                                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: data.accent }} />
                                <span className="truncate font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">{data.category}</span>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label={labels.close}
                                className="rounded-full p-2 text-white/50 transition-colors hover:bg-white/5 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex min-h-0 flex-col overflow-y-auto lg:flex-row" data-lenis-prevent>
                            {/* Galería */}
                            <div className="flex w-full flex-col gap-4 border-white/5 bg-black/40 p-4 sm:p-6 lg:w-[62%] lg:border-r">
                                <div
                                    className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10"
                                    style={{ background: `radial-gradient(80% 80% at 50% 0%, ${data.accent}22, #0d0d0d 70%)` }}
                                >
                                    {current && (
                                        <AnimatePresence mode="wait">
                                            <motion.div
                                                key={current}
                                                className="absolute inset-0"
                                                initial={{ opacity: 0, x: 24 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -24 }}
                                                transition={{ duration: 0.25 }}
                                                drag="x"
                                                dragConstraints={{ left: 0, right: 0 }}
                                                dragElastic={0.2}
                                                onDragEnd={(_, { offset }) => {
                                                    if (offset.x < -50) go(1);
                                                    if (offset.x > 50) go(-1);
                                                }}
                                            >
                                                <Image
                                                    src={current}
                                                    alt={`${data.title} — ${active + 1}/${total}`}
                                                    fill
                                                    sizes="(max-width: 1024px) 95vw, 60vw"
                                                    className={cn(
                                                        'pointer-events-none select-none',
                                                        isPortrait(current) ? 'object-contain p-4' : 'object-contain',
                                                    )}
                                                />
                                            </motion.div>
                                        </AnimatePresence>
                                    )}

                                    {total > 1 && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => go(-1)}
                                                aria-label={labels.prev}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-black/60 p-2 text-white/80 backdrop-blur transition hover:bg-black/80"
                                            >
                                                <ChevronLeft className="h-5 w-5" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => go(1)}
                                                aria-label={labels.next}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-black/60 p-2 text-white/80 backdrop-blur transition hover:bg-black/80"
                                            >
                                                <ChevronRight className="h-5 w-5" />
                                            </button>
                                            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] text-white/60">
                                                {active + 1} / {total}
                                            </span>
                                        </>
                                    )}
                                </div>

                                {total > 1 && (
                                    <div ref={thumbs} className="flex snap-x gap-3 overflow-x-auto pb-2 custom-scrollbar-horizontal">
                                        {data.gallery.map((img, i) => (
                                            <button
                                                key={img}
                                                type="button"
                                                onClick={() => setActive(i)}
                                                className={cn(
                                                    'relative h-16 w-24 shrink-0 snap-center overflow-hidden rounded-lg border-2 bg-[#111] transition-all md:h-20 md:w-32',
                                                    i === active ? 'border-[#a3e635] shadow-[0_0_15px_rgba(163,230,53,0.3)]' : 'border-transparent opacity-50 hover:opacity-100',
                                                )}
                                            >
                                                <Image src={img} alt="" fill sizes="128px" className={isPortrait(img) ? 'object-contain' : 'object-cover object-top'} />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Información */}
                            <div className="flex w-full flex-col p-6 sm:p-8 lg:w-[38%] lg:p-10">
                                <h3 className="mb-2 text-3xl font-black tracking-tighter text-white md:text-4xl">{data.title}</h3>
                                <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-white/45">
                                    <Flag className="h-3 w-[18px] rounded-[2px]" />
                                    <span>{data.location}</span>
                                    {data.tagline && (
                                        <>
                                            <span className="text-white/20">•</span>
                                            <span className="text-lime-gradient text-[#a3e635]">{data.tagline}</span>
                                        </>
                                    )}
                                </div>

                                <p className="mb-8 text-base leading-relaxed text-white/60">{data.description}</p>

                                {data.features && data.features.length > 0 && (
                                    <div className="mb-8">
                                        <h4 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white/40">{labels.keyFeatures}</h4>
                                        <ul className="space-y-3">
                                            {data.features.map((f) => (
                                                <li key={f} className="flex items-start gap-3 text-sm font-medium text-white/85">
                                                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#a3e635]" />
                                                    {f}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {data.scope && (
                                    <div className="mb-8 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                                        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">{labels.scope}</p>
                                        <p className="text-sm text-white/75">{data.scope}</p>
                                    </div>
                                )}

                                <div className="mt-auto flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                                    <a
                                        href={data.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#a3e635] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-black shadow-[0_0_20px_rgba(163,230,53,0.3)] transition-colors hover:bg-[#b5f04a]"
                                    >
                                        {labels.visit}
                                        <ArrowUpRight className="h-4 w-4" />
                                    </a>
                                    <a
                                        href={whatsappLink(labels.wantSimilarMsg.replace('{project}', data.title))}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/5"
                                    >
                                        <MessageCircle className="h-4 w-4 text-[#a3e635]" />
                                        {labels.wantSimilar}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

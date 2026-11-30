'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion, Variants } from 'framer-motion';
import { featuredProjects, archiveProjects } from '@/src/data/projects';
import FeaturedCard, { type FeaturedText } from '@/src/components/portfolio/FeaturedCard';
import CaseModal, { type CaseData } from '@/src/components/portfolio/CaseModal';
import ArchiveList, { type ArchiveText } from '@/src/components/portfolio/ArchiveList';
import RevealText from '@/src/components/motion/RevealText';
import { EASE_OUT } from '@/src/components/motion/constants';

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

const portfolioStyles = `
@keyframes portfolio-orb-1 {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(40px, 40px) scale(1.05); }
    66% { transform: translate(-20px, 60px) scale(0.95); }
}
@keyframes portfolio-float {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-6px); }
}
@media (prefers-reduced-motion: reduce) {
    [style*="portfolio-float"], [style*="portfolio-orb"] { animation: none !important; }
}
`;

export default function Portfolio() {
    const t = useTranslations('Portfolio');
    const [openId, setOpenId] = useState<string | null>(null);

    const featuredTexts = t.raw('featured') as FeaturedText[];
    const archiveTexts = t.raw('archive') as ArchiveText[];

    const featured = featuredProjects
        .map((project) => ({ project, text: featuredTexts.find((x) => x.id === project.id) }))
        .filter((f): f is { project: (typeof featuredProjects)[number]; text: FeaturedText } => Boolean(f.text));

    const archive = archiveProjects
        .map((project) => ({ project, text: archiveTexts.find((x) => x.id === project.id) }))
        .filter((a): a is { project: (typeof archiveProjects)[number]; text: ArchiveText } => Boolean(a.text));

    const caseData: CaseData | null = useMemo(() => {
        if (!openId) return null;
        const f = featured.find((x) => x.project.id === openId);
        if (f) {
            return {
                id: f.project.id,
                title: f.text.title,
                category: f.text.category,
                tagline: f.text.tagline,
                description: f.text.description,
                features: f.text.features,
                scope: f.text.scope,
                location: f.text.location,
                flag: f.project.flag,
                url: f.project.url,
                accent: f.project.accent === '#e8e8e8' ? '#a3e635' : f.project.accent,
                gallery: f.project.gallery,
            };
        }
        const a = archive.find((x) => x.project.id === openId);
        if (a) {
            return {
                id: a.project.id,
                title: a.text.title,
                category: a.text.category,
                description: a.text.description,
                location: a.text.location,
                flag: a.project.flag,
                url: a.project.url,
                accent: '#a3e635',
                gallery: a.project.gallery.length ? a.project.gallery : [a.project.thumbnail],
            };
        }
        return null;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [openId]);

    const cardLabels = { live: t('live'), viewCase: t('view_case'), visit: t('visit') };
    const modalLabels = {
        close: t('close'),
        visit: t('visit'),
        keyFeatures: t('key_features'),
        scope: t('scope'),
        wantSimilar: t('want_similar'),
        // raw: CaseModal reemplaza {project} con el nombre del proyecto.
        wantSimilarMsg: t.raw('want_similar_msg') as string,
        prev: t('prev'),
        next: t('next'),
    };

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: portfolioStyles }} />
            <section id="portfolio" className="relative overflow-hidden" style={{ background: '#050505' }}>
                {/* Fondo animado */}
                <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-50">
                    <div
                        className="absolute"
                        style={{
                            top: '10%',
                            right: '5%',
                            width: '40vw',
                            height: '40vw',
                            maxWidth: '500px',
                            maxHeight: '500px',
                            borderRadius: '50%',
                            background: 'radial-gradient(circle, rgba(163, 230, 53, 0.05) 0%, transparent 60%)',
                            animation: 'portfolio-orb-1 30s ease-in-out infinite',
                        }}
                    />
                </div>

                <div className="relative z-10 w-full py-20 md:py-28 lg:py-32">
                    {/* ─── Encabezado ─── */}
                    <motion.div
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="mx-auto mb-12 flex w-full max-w-[1920px] flex-col px-6 md:mb-16 md:px-12 lg:px-16 xl:px-20 2xl:px-28"
                    >
                        <div className="mb-8 flex w-full items-start justify-between md:mb-12">
                            <div
                                className="inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
                                style={{ border: '1px solid rgba(163, 230, 53, 0.2)', background: 'rgba(163, 230, 53, 0.05)', color: '#a3e635' }}
                            >
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full" style={{ background: '#a3e635' }} />
                                <span className="text-lime-gradient">{t('tag')}</span>
                            </div>
                            <div className="hidden flex-col items-end gap-1 md:flex">
                                <span className="font-mono text-[11px] uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.25)' }}>
                                    [03]
                                </span>
                                <span className="text-lime-gradient font-mono text-[11px] tracking-widest" style={{ color: '#a3e635' }}>
                                    {t('counter')}
                                </span>
                            </div>
                        </div>

                        <div className="mb-10 flex w-full flex-col overflow-hidden">
                            <RevealText
                                as="h2"
                                text={t('title_part1')}
                                className="text-[clamp(3.5rem,10vw,14rem)] font-bold uppercase leading-[0.85] tracking-tighter text-white"
                            />
                            <RevealText
                                text={t('title_part2')}
                                delay={0.12}
                                className="block text-[clamp(3.5rem,10vw,14rem)] font-bold uppercase italic leading-[0.85] tracking-tighter"
                                pieceClassName="text-lime-gradient-display"
                            />
                        </div>

                        <div className="flex w-full flex-col items-start justify-between gap-6 border-b border-white/5 pb-8 md:flex-row md:items-end">
                            <p className="max-w-xl text-[clamp(0.95rem,1.5vw,1.25rem)] font-medium leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
                                {t('subtitle')}
                            </p>
                            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#a3e635] opacity-60" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#a3e635]" />
                                </span>
                                {t('live_count', { count: featured.length + archive.length })}
                            </div>
                        </div>
                    </motion.div>

                    {/* ─── Proyectos destacados (bento) ─── */}
                    <div className="relative mx-auto w-full max-w-[1920px] px-3 md:px-6 lg:px-10 xl:px-14">
                        <div className="pointer-events-none absolute left-1/2 top-1/3 z-0 h-[600px] w-full max-w-[1000px] -translate-x-1/2 rounded-full bg-[#a3e635]/[0.06] blur-[120px]" />
                        <div className="relative z-10 grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-12">
                            {featured.map(({ project, text }, i) => (
                                <FeaturedCard
                                    key={project.id}
                                    project={project}
                                    text={text}
                                    index={i}
                                    labels={cardLabels}
                                    onOpen={() => setOpenId(project.id)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* ─── Archivo de proyectos anteriores ─── */}
                    {archive.length > 0 && (
                        <motion.div
                            variants={fadeUp}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            className="mx-auto mt-24 w-full max-w-[1920px] px-6 md:mt-32 md:px-12 lg:px-16 xl:px-20 2xl:px-28"
                        >
                            <div className="mb-8 flex flex-col justify-between gap-4 md:mb-10 md:flex-row md:items-end">
                                <div>
                                    <span className="text-lime-gradient mb-3 block font-mono text-[11px] uppercase tracking-[0.2em] text-[#a3e635]">{t('archive_tag')}</span>
                                    <h3 className="text-3xl font-bold tracking-tighter text-white md:text-5xl">{t('archive_title')}</h3>
                                </div>
                                <p className="max-w-md text-sm text-white/40 md:text-base">{t('archive_subtitle')}</p>
                            </div>
                            <ArchiveList items={archive} onOpen={setOpenId} liveLabel={t('live')} />
                        </motion.div>
                    )}
                </div>

                <div
                    className="absolute bottom-0 left-0 right-0 z-10 h-px"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(163, 230, 53, 0.1), transparent)' }}
                />
            </section>

            <CaseModal data={caseData} labels={modalLabels} onClose={() => setOpenId(null)} />
        </>
    );
}

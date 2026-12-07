'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion, Variants } from 'framer-motion';
import CountUp from '@/src/components/motion/CountUp';
import RevealText from '@/src/components/motion/RevealText';
import VelocityMarquee from '@/src/components/motion/VelocityMarquee';
import { EASE_OUT } from '@/src/components/motion/constants';
import { handleSectionClick } from '@/src/lib/scrollToSection';
import StatArt from '@/src/components/tech/stats/StatArt';

/* ─── Animation Variants ─── */
const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.12, delayChildren: 0.1 },
    },
};

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1, y: 0,
        transition: { duration: 0.9, ease: EASE_OUT }
    }
};

const scaleIn: Variants = {
    hidden: { opacity: 0, scale: 0.85 },
    visible: {
        opacity: 1, scale: 1,
        transition: { duration: 1.2, ease: EASE_OUT }
    }
};

/* ─── CSS Keyframes ─── */
const statsStyles = `
@keyframes stats-orb-drift-1 {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(40px, -60px) scale(1.08); }
    66% { transform: translate(-30px, -30px) scale(0.95); }
}
@keyframes stats-orb-drift-2 {
    0%, 100% { transform: translate(0, 0) scale(1); }
    33% { transform: translate(-50px, 40px) scale(1.1); }
    66% { transform: translate(30px, 60px) scale(0.93); }
}
@keyframes stats-grid-scroll {
    0% { transform: perspective(400px) rotateX(65deg) translateY(0); }
    100% { transform: perspective(400px) rotateX(65deg) translateY(50px); }
}
`;

/* ─── Counter Animation Hook ─── */
function AnimatedStat({ value, onComplete }: { value: string; onComplete?: () => void }) {
    return (
        <motion.span
            variants={scaleIn}
            className="text-lime-gradient inline-block text-[clamp(2.5rem,5vw,4.5rem)] font-bold tracking-tighter leading-none"
            style={{ color: '#a3e635' }}
        >
            <CountUp value={value} onComplete={onComplete} />
        </motion.span>
    );
}

export default function Stats() {
    const t = useTranslations('Stats');

    // Marquee continuo (acelera con la velocidad del scroll)
    const marqueeText = t('marquee').repeat(3);

    // Cada ilustración arranca cuando su cifra termina de contar (CountUp onComplete).
    const [done, setDone] = useState({ score: false, s1: false, s2: false, s3: false });
    const markDone = (key: keyof typeof done) => () => setDone((d) => (d[key] ? d : { ...d, [key]: true }));
    // Chip de proyecto bajo el cursor → se resalta su luz en el tablero.
    const [hoveredProject, setHoveredProject] = useState<number | null>(null);
    // Las cantidades salen de las mismas cifras publicadas (no se fijan en el código).
    const onlineCount = parseInt(t('score'), 10) || 0;
    const teamCount = parseInt(t('stat2_value'), 10) || 0;

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: statsStyles }} />
            <section className="relative overflow-hidden" style={{ background: '#050505' }}>

                {/* ═══ MARQUEE BAR ═══ */}
                <VelocityMarquee
                    speed={70}
                    className="w-full py-3 md:py-4 whitespace-nowrap relative z-10"
                    style={{ background: 'linear-gradient(90deg, #a3e635, #65a30d, #a3e635)' }}
                >
                    <span
                        className="shrink-0 pr-[0.35em] font-bold text-sm md:text-base uppercase tracking-widest"
                        style={{ color: '#050505' }}
                    >
                        {marqueeText}
                    </span>
                </VelocityMarquee>

                {/* ═══ MAIN CONTENT — fits in viewport ═══ */}
                <div className="relative min-h-[calc(100vh-52px)] flex flex-col">

                    {/* ─── Animated Background ─── */}
                    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                        {/* Glowing Orb 1 — top-left green */}
                        <div
                            className="absolute"
                            style={{
                                top: '-15%',
                                left: '-10%',
                                width: '45vw',
                                height: '45vw',
                                maxWidth: '650px',
                                maxHeight: '650px',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle, rgba(163, 230, 53, 0.1) 0%, rgba(163, 230, 53, 0.03) 40%, transparent 70%)',
                                filter: 'blur(80px)',
                                animation: 'stats-orb-drift-1 22s ease-in-out infinite',
                            }}
                        />

                        {/* Glowing Orb 2 — bottom-right */}
                        <div
                            className="absolute"
                            style={{
                                bottom: '-10%',
                                right: '-5%',
                                width: '40vw',
                                height: '40vw',
                                maxWidth: '600px',
                                maxHeight: '600px',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, rgba(34, 197, 94, 0.02) 40%, transparent 70%)',
                                filter: 'blur(90px)',
                                animation: 'stats-orb-drift-2 28s ease-in-out infinite',
                            }}
                        />

                        {/* Subtle center glow */}
                        <div
                            className="absolute"
                            style={{
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                                width: '50vw',
                                height: '50vw',
                                maxWidth: '700px',
                                maxHeight: '700px',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle, rgba(163, 230, 53, 0.04) 0%, transparent 60%)',
                                filter: 'blur(60px)',
                            }}
                        />

                        {/* Perspective grid at bottom */}
                        <div
                            className="absolute bottom-0 left-0 right-0 h-[30vh] overflow-hidden"
                            style={{ opacity: 0.04 }}
                        >
                            <div
                                style={{
                                    width: '200%',
                                    height: '200%',
                                    marginLeft: '-50%',
                                    backgroundImage: `
                                        linear-gradient(rgba(163, 230, 53, 0.6) 1px, transparent 1px),
                                        linear-gradient(90deg, rgba(163, 230, 53, 0.6) 1px, transparent 1px)
                                    `,
                                    backgroundSize: '60px 60px',
                                    animation: 'stats-grid-scroll 8s linear infinite',
                                    transformOrigin: 'center top',
                                }}
                            />
                        </div>

                        {/* Noise texture */}
                        <div
                            className="absolute inset-0"
                            style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.03'/%3E%3C/svg%3E")`,
                                opacity: 0.4,
                            }}
                        />

                        {/* Horizontal accent line */}
                        <div
                            className="absolute top-0 left-0 right-0 h-px"
                            style={{
                                background: 'linear-gradient(90deg, transparent, rgba(163, 230, 53, 0.15), transparent)',
                            }}
                        />
                    </div>

                    {/* ─── Content Layer ─── */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, amount: 0.2 }}
                        className="relative z-10 w-full px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28 mx-auto max-w-[1920px] flex flex-col justify-between flex-grow py-6 md:py-8 lg:py-10"
                    >
                        {/* Top separator row */}
                        <motion.div
                            variants={fadeUp}
                            className="w-full pt-3 flex justify-between items-center text-[10px] md:text-xs font-mono uppercase mb-4 md:mb-6 lg:mb-8"
                            style={{
                                borderTop: '1px solid rgba(163, 230, 53, 0.1)',
                                color: 'rgba(255,255,255,0.3)',
                            }}
                        >
                            <span>{t('section_id')}</span>
                            <span className="text-lime-gradient" style={{ color: '#a3e635' }}>{t('section_title')}</span>
                            <span>{t('year')}</span>
                        </motion.div>

                        {/* Main Grid: Rating + Statement */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 flex-grow items-center">

                            {/* Left: Rating */}
                            <motion.div
                                variants={fadeUp}
                                className="col-span-1 lg:col-span-4 flex flex-col items-start lg:items-center"
                            >
                                {/* Tablero: una luz por proyecto en línea */}
                                <StatArt kind="online" count={onlineCount} highlight={hoveredProject} enabled={done.score} className="mb-3 h-9 w-[198px]" />
                                <div className="flex items-baseline mb-4">
                                    <CountUp
                                        value={t('score')}
                                        duration={1.8}
                                        onComplete={markDone('score')}
                                        className="text-[clamp(4rem,14vw,9rem)] font-bold tracking-tighter leading-none"
                                        style={{ color: '#ffffff' }}
                                    />
                                    <span
                                        className="text-xl lg:text-3xl font-bold tracking-tighter ml-2"
                                        style={{ color: 'rgba(255,255,255,0.25)' }}
                                    >
                                        {t('score_max')}
                                    </span>
                                </div>
                                <p
                                    className="text-[10px] md:text-xs font-mono uppercase tracking-[0.2em] mb-3 lg:text-center"
                                    style={{ color: 'rgba(255,255,255,0.35)' }}
                                >
                                    {t('score_label')}
                                </p>
                                <div className="flex flex-wrap gap-1.5 md:gap-2 lg:justify-center max-w-sm">
                                    {(t.raw('live_projects') as string[]).map((name, i) => (
                                        <motion.a
                                            key={name}
                                            href="#portfolio"
                                            onClick={(e) => handleSectionClick(e, 'portfolio')}
                                            onPointerEnter={() => setHoveredProject(i)}
                                            onPointerLeave={() => setHoveredProject(null)}
                                            onFocus={() => setHoveredProject(i)}
                                            onBlur={() => setHoveredProject(null)}
                                            initial={{ opacity: 0, y: 8 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: 0.3 + i * 0.08, duration: 0.4, ease: 'easeOut' }}
                                            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] md:text-xs font-semibold transition-colors hover:bg-[#a3e635] hover:text-[#050505]"
                                            style={{ borderColor: 'rgba(163,230,53,0.25)', color: 'rgba(255,255,255,0.75)' }}
                                        >
                                            <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                                            {name}
                                        </motion.a>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Right: Statement & Numbers */}
                            <motion.div
                                variants={fadeUp}
                                className="col-span-1 lg:col-span-8 flex flex-col justify-center"
                            >
                                <RevealText
                                    as="h2"
                                    text={t('statement')}
                                    stagger={0.035}
                                    className="text-[clamp(1.3rem,3.2vw,2.8rem)] font-bold leading-[0.95] tracking-tighter uppercase mb-6 md:mb-8 lg:mb-10 text-white/90"
                                />

                                {/* Stats Row */}
                                <div
                                    className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8 pt-6 md:pt-8"
                                    style={{ borderTop: '1px solid rgba(163, 230, 53, 0.1)' }}
                                >
                                    <motion.div variants={fadeUp}>
                                        {/* Móvil: ilustración a la derecha de la cifra. ≥640: encima. */}
                                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-start sm:justify-start sm:gap-0">
                                            <StatArt kind="countries" enabled={done.s1} className="order-2 h-16 w-[72px] sm:order-none sm:mb-3" />
                                            <AnimatedStat value={t('stat1_value')} onComplete={markDone('s1')} />
                                        </div>
                                        <p
                                            className="text-[10px] md:text-xs font-mono uppercase tracking-widest max-w-[200px] mt-3"
                                            style={{ color: 'rgba(255,255,255,0.3)' }}
                                        >
                                            {t('stat1_label')}
                                        </p>
                                    </motion.div>
                                    <motion.div variants={fadeUp}>
                                        {/* Móvil: ilustración a la derecha de la cifra. ≥640: encima. */}
                                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-start sm:justify-start sm:gap-0">
                                            <StatArt kind="team" count={teamCount} enabled={done.s2} className="order-2 h-16 w-[132px] sm:order-none sm:mb-3" />
                                            <AnimatedStat value={t('stat2_value')} onComplete={markDone('s2')} />
                                        </div>
                                        <p
                                            className="text-[10px] md:text-xs font-mono uppercase tracking-widest max-w-[200px] mt-3"
                                            style={{ color: 'rgba(255,255,255,0.3)' }}
                                        >
                                            {t('stat2_label')}
                                        </p>
                                    </motion.div>
                                    <motion.div variants={fadeUp}>
                                        {/* Móvil: ilustración a la derecha de la cifra. ≥640: encima. */}
                                        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-start sm:justify-start sm:gap-0">
                                            <StatArt kind="cycle" enabled={done.s3} className="order-2 h-16 w-16 sm:order-none sm:mb-3" />
                                            <AnimatedStat value={t('stat3_value')} onComplete={markDone('s3')} />
                                        </div>
                                        <p
                                            className="text-[10px] md:text-xs font-mono uppercase tracking-widest max-w-[200px] mt-3"
                                            style={{ color: 'rgba(255,255,255,0.3)' }}
                                        >
                                            {t('stat3_label')}
                                        </p>
                                    </motion.div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Bottom accent */}
                        <motion.div
                            variants={fadeUp}
                            className="mt-8 md:mt-12"
                        >
                            <div
                                className="w-full h-px"
                                style={{
                                    background: 'linear-gradient(90deg, transparent, rgba(163, 230, 53, 0.12), transparent)',
                                }}
                            />
                        </motion.div>
                    </motion.div>
                </div>
            </section>
        </>
    );
}

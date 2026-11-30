import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowUpRight } from 'lucide-react';
import { Link } from '@/src/i18n/routing';
import { featuredProjects } from '@/src/data/projects';
import RevealText from '@/src/components/motion/RevealText';
import RevealImage from '@/src/components/motion/RevealImage';
import { cn } from '@/src/lib/utils';

type FeaturedText = { id: string; title: string; category: string };

/**
 * "Trabajos que hablan por nosotros": los 5 proyectos destacados (mismos datos que el portafolio:
 * src/data/projects.ts + Portfolio.featured), enlazados a /#portfolio.
 */
export default function AboutWork() {
    const t = useTranslations('About');
    const tp = useTranslations('Portfolio');
    const texts = tp.raw('featured') as FeaturedText[];
    const items = featuredProjects
        .map((project) => ({ project, text: texts.find((x) => x.id === project.id) }))
        .filter((x): x is { project: (typeof featuredProjects)[number]; text: FeaturedText } => Boolean(x.text));

    return (
        <section className="relative py-20 md:py-32">
            <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                            <span className="h-px w-8 bg-[#a3e635]/60" />
                            {t('work_tag')}
                        </p>
                        <RevealText
                            as="h2"
                            text={t('work_title')}
                            className="max-w-4xl text-[clamp(2.5rem,6vw,6.5rem)] font-bold leading-[0.9] tracking-tighter text-white"
                        />
                    </div>
                    <Link
                        href="/#portfolio"
                        className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:border-[#a3e635] hover:text-[#a3e635] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635] md:self-auto"
                    >
                        {t('work_cta')}
                        <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                </div>

                <ul className="grid gap-4 md:grid-cols-6 md:gap-5">
                    {items.map(({ project, text }, i) => (
                        <li key={project.id} className={cn(i < 2 ? 'md:col-span-3' : 'md:col-span-2')}>
                            <Link
                                href="/#portfolio"
                                className="group block rounded-[1.5rem] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]"
                            >
                                <RevealImage
                                    delay={(i % 3) * 0.08}
                                    className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] border border-white/[0.08]"
                                >
                                    <div className="relative h-full w-full" style={{ background: project.background }}>
                                        <Image
                                            src={project.desktop}
                                            alt={`${text.title} — ${text.category}`}
                                            fill
                                            sizes={i < 2 ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 100vw, 33vw'}
                                            className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                        />
                                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent" />
                                    </div>
                                </RevealImage>
                                <div className="mt-4 flex items-start justify-between gap-4 px-1">
                                    <div>
                                        <h3 className="text-xl font-bold tracking-tight text-white md:text-2xl">{text.title}</h3>
                                        <p className="mt-1 text-sm text-white/50">{text.category}</p>
                                    </div>
                                    <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#a3e635]/25 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[#a3e635]">
                                        <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                                        {t('work_live')}
                                    </span>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

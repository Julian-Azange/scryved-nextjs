import { useTranslations } from 'next-intl';
import { MapPin } from 'lucide-react';
import EntranceWords from '@/src/components/motion/EntranceWords';
import ProjectGraph, { type GraphProject } from '@/src/components/about/ProjectGraph';
import Disclosure from '@/src/components/about/Disclosure';

/**
 * Inicio de /about: titular corto (2 líneas) + párrafo corto + "Leer nuestra historia" (el texto
 * largo: filosofía y "lo que somos") y, al lado (debajo en móvil), el grafo "De Pitalito al mundo".
 * El titular sale pintado del servidor (EntranceWords) y entra por CSS con el loader: buen LCP.
 */
export default function AboutHero() {
    const t = useTranslations('About');
    const tp = useTranslations('Portfolio');
    const line1 = t('hero_title_1');
    const whatWeAre = t.raw('what_we_are') as string[];
    const philosophy = t.raw('philosophy') as string[];
    const projects = tp.raw('featured') as GraphProject[];

    return (
        <section className="relative overflow-hidden pb-12 pt-28 md:pb-16 md:pt-36">
            {/* Fondo estático: brillo lima + cuadrícula que se desvanece */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div
                    className="absolute -right-[10%] -top-[20%] h-[70vw] w-[70vw] max-h-[900px] max-w-[900px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.09) 0%, rgba(163,230,53,0.025) 35%, transparent 65%)' }}
                />
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                        backgroundSize: '72px 72px',
                        WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 30% 30%, #000 10%, transparent 75%)',
                        maskImage: 'radial-gradient(ellipse 80% 70% at 30% 30%, #000 10%, transparent 75%)',
                    }}
                />
            </div>

            <div className="relative z-10 mx-auto grid w-full max-w-[1920px] gap-12 px-6 md:px-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 xl:px-20 2xl:px-28">
                <div className="lg:col-span-6 xl:col-span-6">
                    <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <span
                            data-hero-item="0"
                            className="inline-flex items-center gap-2.5 rounded-full border border-[#a3e635]/20 bg-[#a3e635]/[0.05] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                            <span className="text-lime-gradient">{t('tag')}</span>
                        </span>
                        <span data-hero-item="1" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/60">
                            <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#a3e635]" strokeWidth={1.5} />
                            {t('location')}
                        </span>
                    </div>

                    <h1 className="text-[clamp(2rem,8.6vw,4.5rem)] font-bold uppercase leading-[0.86] tracking-tighter lg:text-[clamp(3rem,5.1vw,5.75rem)]">
                        <EntranceWords text={line1} className="block text-white" />
                        <EntranceWords
                            text={t('hero_title_2')}
                            offset={line1.split(' ').length}
                            className="block italic"
                            pieceClassName="text-lime-gradient-display"
                        />
                    </h1>

                    {/* Párrafo corto (máx. 3 líneas). Sin data-hero-item: en móvil es el LCP. */}
                    <p data-hero-intro className="mt-8 max-w-xl text-[14.5px] font-medium leading-relaxed tracking-[-0.005em] text-white/70 sm:text-[clamp(1rem,1.35vw,1.2rem)]">{whatWeAre[0]}</p>

                    <Disclosure openLabel={t('story_open')} closeLabel={t('story_close')} className="mt-2 max-w-2xl">
                        <div className="mt-6 space-y-4 border-l border-[#a3e635]/30 pl-5 text-[15px] leading-relaxed text-white/70 md:text-base">
                            <p className="text-white">{philosophy.slice(0, 2).join(' ')}</p>
                            <p>{philosophy.slice(2, 6).join(' ')}</p>
                            <p className="font-semibold text-[#a3e635]">{philosophy[6]}</p>
                            {whatWeAre.slice(1).map((p) => (
                                <p key={p}>{p}</p>
                            ))}
                        </div>
                    </Disclosure>
                </div>

                <div className="lg:col-span-6 xl:col-span-6">
                    <ProjectGraph
                        projects={projects}
                        title={t('graph_title')}
                        centerLabel={t('graph_center')}
                        hint={t('graph_hint')}
                        cta={t('graph_cta')}
                        label={t('graph_label')}
                    />
                </div>
            </div>
        </section>
    );
}

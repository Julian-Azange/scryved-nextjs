import { useTranslations } from 'next-intl';
import { MapPin } from 'lucide-react';
import EntranceWords from '@/src/components/motion/EntranceWords';

/**
 * Primera pantalla de /about. Componente de servidor: el titular sale pintado desde el HTML
 * (EntranceWords) y entra por CSS cuando el loader abre la cortina, igual que el Hero de inicio.
 */
export default function AboutHero() {
    const t = useTranslations('About');
    const line1 = t('hero_title_1');
    const intro = (t.raw('what_we_are') as string[])[0];

    return (
        <section className="relative flex min-h-[88svh] flex-col justify-end overflow-hidden pb-14 pt-32 md:pb-20">
            {/* Fondo: brillo lima arriba a la derecha + cuadrícula que se desvanece (estático) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                <div
                    className="absolute -right-[10%] -top-[20%] h-[70vw] w-[70vw] max-h-[900px] max-w-[900px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.10) 0%, rgba(163,230,53,0.03) 35%, transparent 65%)' }}
                />
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
                        backgroundSize: '72px 72px',
                        WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 70% 30%, #000 10%, transparent 75%)',
                        maskImage: 'radial-gradient(ellipse 80% 70% at 70% 30%, #000 10%, transparent 75%)',
                    }}
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#050505]" />
            </div>

            <div className="relative z-10 mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <div className="mb-10 flex flex-wrap items-center justify-between gap-4 md:mb-14">
                    <span
                        data-hero-item="0"
                        className="inline-flex items-center gap-2.5 rounded-full border border-[#a3e635]/20 bg-[#a3e635]/[0.05] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
                    >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#a3e635]" />
                        <span className="text-lime-gradient">{t('tag')}</span>
                    </span>
                    <span data-hero-item="1" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">
                        <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-[#a3e635]" strokeWidth={1.5} />
                        {t('location')}
                    </span>
                </div>

                <h1 className="text-[clamp(3.25rem,11.5vw,13rem)] font-bold uppercase leading-[0.85] tracking-tighter">
                    <EntranceWords text={line1} className="block text-white" />
                    <EntranceWords
                        text={t('hero_title_2')}
                        offset={line1.split(' ').length}
                        className="block italic"
                        pieceClassName="text-lime-gradient-display"
                    />
                </h1>

                <div className="mt-10 flex flex-col gap-8 border-t border-white/[0.07] pt-8 md:mt-14 md:flex-row md:items-end md:justify-between">
                    {/* Sin data-hero-item: en móvil este párrafo es el LCP y no debe volver a ocultarse. */}
                    <p className="max-w-xl text-[clamp(1rem,1.4vw,1.25rem)] font-medium leading-relaxed text-white/60">
                        {intro}
                    </p>
                    <span data-hero-item="3" aria-hidden="true" className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/55">
                        <span className="relative h-8 w-px overflow-hidden bg-white/10">
                            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-hint_1.8s_ease-in-out_infinite] bg-[#a3e635] motion-reduce:animate-none" />
                        </span>
                        {t('scroll_hint')}
                    </span>
                </div>
            </div>
        </section>
    );
}

import { useTranslations } from 'next-intl';
import { MapPin } from 'lucide-react';
import EntranceWords from '@/src/components/motion/EntranceWords';
import IntentSceneSlot from '@/src/components/tech/intent/IntentSceneSlot';

/**
 * Inicio de /about: titular corto (2 líneas) + párrafo corto y, al lado (debajo en móvil), la escena
 * "De la intención al producto" (tech/intent), que reemplaza al grafo de proyectos. La historia larga
 * ahora la cuenta Julián en primera persona (FounderSpotlight).
 * El titular sale pintado del servidor (EntranceWords) y entra por CSS con el loader: buen LCP.
 */
export default function AboutHero() {
    const t = useTranslations('About');
    const line1 = t('hero_title_1');
    const whatWeAre = t.raw('what_we_are') as string[];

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

            <div className="relative z-10 mx-auto grid w-full max-w-[1920px] gap-9 px-6 md:px-12 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 xl:px-20 2xl:px-28">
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
                </div>

                {/* Escena: se acelera con el cursor encima (data-scene-hover), como en Servicio técnico */}
                <div data-scene-hover className="w-full max-w-[560px] justify-self-center lg:col-span-6 lg:justify-self-end">
                    <p data-hero-item="2" className="mb-3 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-white/55 md:mb-4 md:text-[11px]">
                        <span aria-hidden="true" className="h-px w-8 bg-[#a3e635]/60" />
                        {t('intent_label')}
                    </p>
                    <IntentSceneSlot />
                </div>
            </div>
        </section>
    );
}

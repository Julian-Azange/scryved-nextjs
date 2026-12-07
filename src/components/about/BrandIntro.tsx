import { useTranslations } from 'next-intl';
import RevealText from '@/src/components/motion/RevealText';

/**
 * "Qué es Scryved": la marca personal en pocas líneas. Abre el bloque de marca de /about
 * (le siguen las cifras, misión y visión, y los valores). Componente de servidor.
 */
export default function BrandIntro() {
    const t = useTranslations('About');

    return (
        <section aria-labelledby="brand-title" className="relative pb-12 pt-20 md:pb-16 md:pt-32">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(90%,1100px)] -translate-x-1/2"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(163,230,53,0.35), transparent)' }}
            />
            <div className="mx-auto grid w-full max-w-[1920px] gap-8 px-6 md:px-12 lg:grid-cols-12 lg:items-end lg:gap-10 lg:px-16 xl:px-20 2xl:px-28">
                <div className="lg:col-span-7">
                    <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
                        <span className="h-px w-8 bg-[#a3e635]/60" />
                        {t('brand_tag')}
                    </p>
                    <h2 id="brand-title" className="max-w-4xl text-[clamp(2.25rem,5.6vw,5.5rem)] font-bold leading-[0.95] tracking-tighter text-white">
                        <RevealText text={t('brand_title')} />
                    </h2>
                </div>
                <p className="max-w-xl text-[clamp(1rem,1.3vw,1.15rem)] leading-relaxed text-white/65 lg:col-span-5">
                    {t('brand_lead')}
                </p>
            </div>
        </section>
    );
}

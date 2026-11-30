import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/src/i18n/routing';
import RevealText from '@/src/components/motion/RevealText';
import Magnetic from '@/src/components/motion/Magnetic';

/** Cierre de /about: llamado a la acción hacia la sección de contacto. */
export default function AboutCTA() {
    const t = useTranslations('About');

    return (
        <section className="relative overflow-hidden py-24 md:py-36">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[60vw] w-[60vw] max-h-[760px] max-w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(163,230,53,0.12) 0%, transparent 62%)' }}
            />
            <div className="relative mx-auto flex w-full max-w-[1920px] flex-col items-center px-6 text-center md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <p className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                    <span className="h-px w-8 bg-[#a3e635]/60" />
                    {t('cta_tag')}
                    <span className="h-px w-8 bg-[#a3e635]/60" />
                </p>
                <h2 className="text-[clamp(2.75rem,8vw,8.5rem)] font-bold uppercase leading-[0.88] tracking-tighter">
                    <RevealText text={t('cta_title_1')} className="block text-white" />
                    <RevealText text={t('cta_title_2')} delay={0.12} className="block italic" pieceClassName="text-lime-gradient-display" />
                </h2>
                <p className="mt-8 max-w-xl text-[clamp(1rem,1.3vw,1.15rem)] leading-relaxed text-white/55">{t('cta_subtitle')}</p>
                <Magnetic strength={0.3} className="mt-10">
                    <Link
                        href="/#contact"
                        className="group inline-flex items-center gap-3 rounded-full bg-[#a3e635] px-8 py-4 text-base font-bold text-[#050505] shadow-[0_0_40px_rgba(163,230,53,0.3)] transition-colors hover:bg-[#b9f25c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]"
                    >
                        {t('cta_button')}
                        <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                </Magnetic>
            </div>
        </section>
    );
}

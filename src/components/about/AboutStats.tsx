import { useTranslations } from 'next-intl';
import CountUp from '@/src/components/motion/CountUp';

/**
 * Franja de cifras verificadas bajo el inicio (About.stats): 5 productos en producción,
 * 12 proyectos en línea, 14 personas, 2 países. No agregar cifras sin confirmación del dueño.
 */
export default function AboutStats() {
    const t = useTranslations('About');
    const stats = t.raw('stats') as { value: string; label: string }[];

    return (
        <section className="relative pb-16 md:pb-24" aria-label={t('tag')}>
            <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <dl className="grid grid-cols-2 border-y border-white/[0.08] lg:grid-cols-4">
                    {stats.map((s, i) => (
                        <div
                            key={s.label}
                            className={`flex flex-col gap-2 py-7 md:py-10 ${i % 2 === 1 ? 'border-l border-white/[0.08] pl-5 md:pl-8' : 'lg:pl-0'} ${i >= 2 ? 'border-t border-white/[0.08] lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-8' : ''}`}
                        >
                            <dt className="order-2 font-mono text-[10px] uppercase leading-snug tracking-[0.18em] text-white/60 md:text-[11px]">{s.label}</dt>
                            <dd className="order-1 text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.85] tracking-tighter">
                                <CountUp value={s.value} className="text-lime-gradient inline-block" />
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

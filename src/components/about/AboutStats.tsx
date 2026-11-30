import { useTranslations } from 'next-intl';
import CountUp from '@/src/components/motion/CountUp';

/**
 * Franja de cifras verificadas (About.stats: 14 personas, 12 proyectos en línea, 2 países).
 * No agregar cifras aquí sin confirmación del dueño (ver BITACORA.md).
 */
export default function AboutStats() {
    const t = useTranslations('About');
    const stats = t.raw('stats') as { value: string; label: string }[];

    return (
        <section className="relative py-16 md:py-24">
            <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <p className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                    <span className="h-px w-8 bg-[#a3e635]/60" />
                    {t('stats_tag')}
                </p>
                <dl className="grid divide-y divide-white/[0.08] border-y border-white/[0.08] md:grid-cols-3 md:divide-x md:divide-y-0">
                    {stats.map((s) => (
                        <div key={s.label} className="flex flex-col gap-3 py-8 md:px-8 md:py-12 md:first:pl-0">
                            <dt className="order-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">{s.label}</dt>
                            <dd className="order-1 text-[clamp(4rem,9vw,8.5rem)] font-bold leading-[0.85] tracking-tighter">
                                <CountUp value={s.value} className="text-lime-gradient inline-block" />
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
}

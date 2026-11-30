import { useTranslations } from 'next-intl';
import { Crosshair, Telescope, Quote } from 'lucide-react';
import RevealText from '@/src/components/motion/RevealText';
import { cn } from '@/src/lib/utils';
import { SITE } from '@/src/lib/site';

/**
 * "Lo que somos" + misión + visión en composición editorial, y la cita destacada.
 * Misión y visión: dos tarjetas de contraste distinto (lima sólido / cristal oscuro) con ícono lineal
 * y una línea de luz en el borde superior. Componente de servidor; las entradas usan RevealText.
 */

function Card({
    variant,
    icon,
    title,
    body,
    className,
}: {
    variant: 'solid' | 'glass';
    icon: React.ReactNode;
    title: string;
    body: string;
    className?: string;
}) {
    const solid = variant === 'solid';
    return (
        <article
            className={cn(
                'group relative isolate overflow-hidden rounded-[1.75rem] p-7 md:p-9',
                solid ? 'bg-[#a3e635] text-[#050505]' : 'border border-white/[0.08] bg-white/[0.025] text-white backdrop-blur-xl',
                className,
            )}
        >
            {/* Línea de luz en el borde superior + brillo de esquina */}
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px"
                style={{ background: solid ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)' : 'linear-gradient(90deg, transparent, rgba(163,230,53,0.7), transparent)' }}
            />
            <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 -z-10 h-64 w-64 rounded-full transition-opacity duration-700 group-hover:opacity-100 opacity-60"
                style={{ background: solid ? 'radial-gradient(circle, rgba(255,255,255,0.45), transparent 65%)' : 'radial-gradient(circle, rgba(163,230,53,0.14), transparent 65%)' }}
            />
            <div
                className={cn(
                    'mb-10 flex h-12 w-12 items-center justify-center rounded-2xl border md:mb-14',
                    solid ? 'border-[#050505]/20 bg-[#050505]/[0.06]' : 'border-[#a3e635]/25 bg-[#a3e635]/[0.06] text-[#a3e635]',
                )}
            >
                {icon}
            </div>
            <h3 className={cn('mb-4 text-2xl font-bold tracking-tight md:text-3xl', !solid && 'text-white')}>{title}</h3>
            <p className={cn('text-[15px] leading-relaxed md:text-base', solid ? 'text-[#050505]/75' : 'text-white/60')}>{body}</p>
        </article>
    );
}

export default function Identity() {
    const t = useTranslations('About');
    const whatWeAre = t.raw('what_we_are') as string[];
    // [0] ya se usa en el Hero; [4] coincide con la cita destacada.
    const [, p1, p2, statement] = whatWeAre;

    return (
        <section className="relative py-20 md:py-32">
            <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
                    {/* Texto editorial */}
                    <div className="lg:col-span-6 xl:col-span-7">
                        <p className="mb-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">
                            <span className="h-px w-8 bg-[#a3e635]/60" />
                            {t('identity_tag')}
                        </p>
                        <RevealText
                            as="h2"
                            text={t('what_we_are_title')}
                            className="mb-10 text-[clamp(2.75rem,7vw,7.5rem)] font-bold uppercase leading-[0.88] tracking-tighter text-white"
                        />
                        <div className="max-w-2xl space-y-5 text-[clamp(1rem,1.3vw,1.2rem)] leading-relaxed text-white/60">
                            <p>{p1}</p>
                            <p>{p2}</p>
                        </div>
                        <p className="mt-10 text-[clamp(1.4rem,2.4vw,2.25rem)] font-semibold tracking-tight text-white">
                            <span className="text-lime-gradient">—</span> {statement}
                        </p>
                    </div>

                    {/* Misión y visión: contraste distinto */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1 xl:col-span-5">
                        <Card
                            variant="solid"
                            icon={<Crosshair aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />}
                            title={t('mission_title')}
                            body={t('mission')}
                        />
                        <Card
                            variant="glass"
                            icon={<Telescope aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />}
                            title={t('vision_title')}
                            body={t('vision')}
                            className="lg:ml-12"
                        />
                    </div>
                </div>

                {/* Cita destacada */}
                <figure className="relative mt-24 border-t border-white/[0.07] pt-14 md:mt-36 md:pt-20">
                    <Quote aria-hidden="true" className="mb-8 h-10 w-10 text-[#a3e635]" strokeWidth={1.25} />
                    <blockquote>
                        <RevealText
                            as="p"
                            text={t('quote')}
                            stagger={0.035}
                            className="max-w-6xl text-[clamp(1.9rem,4.6vw,5rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-white"
                        />
                    </blockquote>
                    <figcaption className="mt-8 font-mono text-[11px] uppercase tracking-[0.3em] text-white/55">— {SITE.name}</figcaption>
                </figure>
            </div>
        </section>
    );
}

import { useTranslations } from 'next-intl';
import AnimScope from '@/src/components/motion/AnimScope';
import Disclosure from '@/src/components/about/Disclosure';
import { cn } from '@/src/lib/utils';

/**
 * Misión y visión: dos tarjetas con ilustración animada (SVG + CSS en globals.css, bloque .mv),
 * titular de una frase, texto recortado a 2 líneas y "Ver más" con el texto completo (el de siempre).
 */

/** Misión: líneas de código que se convierten en una interfaz. */
function CodeToUI() {
    const lines = [
        { x: 0, w: 62 },
        { x: 12, w: 88 },
        { x: 12, w: 54 },
        { x: 24, w: 70 },
        { x: 12, w: 40 },
        { x: 0, w: 30 },
    ];
    return (
        <svg viewBox="0 0 260 150" className="h-full w-full" aria-hidden="true">
            {/* Código */}
            <g className="mv-code" transform="translate(16 22)">
                {lines.map((l, i) => (
                    <g key={i} transform={`translate(${l.x} ${i * 18})`} style={{ ['--i' as string]: i }}>
                        <rect width="8" height="7" rx="2" fill="#050505" opacity="0.35" />
                        <rect x="12" width={l.w} height="7" rx="3.5" fill="#050505" className="mv-code-line" />
                    </g>
                ))}
            </g>
            {/* Flecha */}
            <path d="M128 75 h18 m-6 -6 l6 6 l-6 6" fill="none" stroke="#050505" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mv-arrow" />
            {/* Interfaz */}
            <g className="mv-ui" transform="translate(158 18)">
                <rect width="88" height="114" rx="10" fill="none" stroke="#050505" strokeWidth="2" />
                <rect x="0" y="0" width="88" height="16" rx="8" fill="#050505" opacity="0.15" />
                <circle cx="10" cy="8" r="2.5" fill="#050505" />
                <circle cx="18" cy="8" r="2.5" fill="#050505" opacity="0.6" />
                <rect x="10" y="26" width="68" height="30" rx="5" fill="#050505" className="mv-ui-block" style={{ ['--i' as string]: 0 }} />
                <rect x="10" y="64" width="44" height="6" rx="3" fill="#050505" className="mv-ui-block" style={{ ['--i' as string]: 1 }} />
                <rect x="10" y="76" width="60" height="6" rx="3" fill="#050505" opacity="0.5" className="mv-ui-block" style={{ ['--i' as string]: 2 }} />
                <rect x="10" y="92" width="34" height="12" rx="6" fill="#050505" className="mv-ui-block" style={{ ['--i' as string]: 3 }} />
            </g>
        </svg>
    );
}

/** Visión: un horizonte con ondas que se expanden y una cuadrícula en perspectiva. */
function Horizon() {
    return (
        <svg viewBox="0 0 260 150" className="h-full w-full" aria-hidden="true">
            <defs>
                <linearGradient id="mv-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(163,230,53,0)" />
                    <stop offset="100%" stopColor="rgba(163,230,53,0.18)" />
                </linearGradient>
                <clipPath id="mv-clip">
                    <rect width="260" height="96" />
                </clipPath>
            </defs>
            <rect width="260" height="96" fill="url(#mv-sky)" />
            <g clipPath="url(#mv-clip)" fill="none" stroke="#a3e635">
                {[0, 1, 2, 3].map((i) => (
                    <circle key={i} cx="130" cy="96" r="60" strokeWidth="1.2" className="mv-wave" style={{ ['--i' as string]: i }} />
                ))}
                <circle cx="130" cy="96" r="22" fill="#a3e635" stroke="none" opacity="0.9" />
            </g>
            <line x1="0" y1="96" x2="260" y2="96" stroke="#a3e635" strokeWidth="1.5" />
            {/* Cuadrícula en perspectiva */}
            <g stroke="rgba(163,230,53,0.35)" strokeWidth="1" className="mv-grid">
                {[-120, -70, -30, 0, 30, 70, 120].map((d) => (
                    <line key={d} x1={130 + d * 0.2} y1="96" x2={130 + d * 1.6} y2="150" />
                ))}
                {[104, 114, 128, 146].map((y) => (
                    <line key={y} x1="0" y1={y} x2="260" y2={y} />
                ))}
            </g>
        </svg>
    );
}

function Card({
    variant,
    kicker,
    headline,
    body,
    more,
    less,
    illustration,
}: {
    variant: 'solid' | 'glass';
    kicker: string;
    headline: string;
    body: string;
    more: string;
    less: string;
    illustration: React.ReactNode;
}) {
    const solid = variant === 'solid';
    return (
        <article
            className={cn(
                'relative isolate flex flex-col overflow-hidden rounded-[1.75rem] p-6 md:p-8',
                solid ? 'bg-[#a3e635] text-[#050505]' : 'border border-white/[0.08] bg-[#0b0d0b] text-white',
            )}
        >
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px"
                style={{ background: solid ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)' : 'linear-gradient(90deg, transparent, rgba(163,230,53,0.7), transparent)' }}
            />
            <AnimScope className={cn('mv mb-6 aspect-[26/15] w-full overflow-hidden rounded-2xl', solid ? 'bg-[#050505]/[0.06]' : 'bg-[#a3e635]/[0.04]')}>
                {illustration}
            </AnimScope>
            <p className={cn('mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.25em]', solid ? 'text-[#050505]/75' : 'text-[#a3e635]')}>{kicker}</p>
            <h2 className="mb-3 text-[clamp(1.5rem,2.4vw,2.1rem)] font-bold leading-[1.05] tracking-tight">{headline}</h2>
            <Disclosure
                openLabel={more}
                closeLabel={less}
                buttonClassName={solid ? 'text-[#050505] focus-visible:outline-[#050505]' : undefined}
                preview={<p className={cn('line-clamp-2 text-[15px] leading-relaxed', solid ? 'text-[#050505]/80' : 'text-white/70')}>{body}</p>}
            >
                <p className={cn('text-[15px] leading-relaxed', solid ? 'text-[#050505]/85' : 'text-white/75')}>{body}</p>
            </Disclosure>
        </article>
    );
}

export default function MissionVision() {
    const t = useTranslations('About');
    return (
        <section className="relative py-16 md:py-24">
            <div className="mx-auto grid w-full max-w-[1920px] gap-5 px-6 md:grid-cols-2 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <Card
                    variant="solid"
                    kicker={t('mission_title')}
                    headline={t('mission_headline')}
                    body={t('mission')}
                    more={t('see_more')}
                    less={t('see_less')}
                    illustration={<CodeToUI />}
                />
                <Card
                    variant="glass"
                    kicker={t('vision_title')}
                    headline={t('vision_headline')}
                    body={t('vision')}
                    more={t('see_more')}
                    less={t('see_less')}
                    illustration={<Horizon />}
                />
            </div>
        </section>
    );
}

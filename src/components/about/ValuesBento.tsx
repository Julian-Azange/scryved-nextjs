import { Compass, Cpu, Handshake, PenTool, Rocket, type LucideIcon } from 'lucide-react';
import AnimScope from '@/src/components/motion/AnimScope';
import { cn } from '@/src/lib/utils';

/**
 * "Lo que somos" como bento grid: tarjeta principal (título + "Combinamos estrategia, diseño e
 * ingeniería…") y 5 valores con título, una línea y un detalle visual.
 * - Fondo oscuro con profundidad + borde con degradado verde.
 * - Spotlight que sigue el cursor (solo puntero fino): un único listener delegado en AnimScope escribe
 *   --mx/--my en la tarjeta [data-spot]. Componente de servidor (menos JS al hidratar).
 * - Ícono que se anima al pasar el cursor y una vez al entrar en pantalla (táctil/teclado).
 * - Reduced motion y táctil: versión estática.
 */

type Value = { id: string; title: string; line: string };

const ICONS: Record<string, LucideIcon> = {
    strategy: Compass,
    design: PenTool,
    engineering: Cpu,
    together: Handshake,
    impact: Rocket,
};

// Tamaños del bento (4 columnas en escritorio)
const SPAN: Record<string, string> = {
    strategy: 'lg:col-span-1',
    design: 'lg:col-span-1',
    engineering: 'md:col-span-2 lg:col-span-2',
    together: 'lg:col-span-2',
    impact: 'lg:col-span-2',
};

function Shell({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <div data-spot className={cn('bento-card group relative rounded-[1.5rem] p-px', className)}>
            <div className="bento-inner relative flex h-full flex-col overflow-hidden rounded-[calc(1.5rem-1px)] p-6 md:p-7">{children}</div>
        </div>
    );
}

export default function ValuesBento({ tag, title, lead, values }: { tag: string; title: string; lead: string; values: Value[] }) {
    return (
        <section className="relative py-16 md:py-24">
            <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16 xl:px-20 2xl:px-28">
                <p className="mb-8 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
                    <span className="h-px w-8 bg-[#a3e635]/60" />
                    {tag}
                </p>
                <AnimScope spotlight className="bento grid gap-4 md:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(190px,auto)]">
                    {/* Tarjeta principal */}
                    <Shell className="md:col-span-2 lg:row-span-2">
                        <div aria-hidden="true" className="bento-rings pointer-events-none absolute -right-10 -top-10 h-64 w-64 md:h-80 md:w-80">
                            <svg viewBox="0 0 200 200" className="h-full w-full">
                                {[
                                    { cx: 80, cy: 85 },
                                    { cx: 120, cy: 85 },
                                    { cx: 100, cy: 120 },
                                ].map((c, i) => (
                                    <circle key={i} cx={c.cx} cy={c.cy} r="48" fill="none" stroke="#a3e635" strokeOpacity={0.5 - i * 0.1} strokeWidth="1" className="bento-ring" style={{ ['--i' as string]: i }} />
                                ))}
                                <circle cx="100" cy="97" r="6" fill="#a3e635" />
                            </svg>
                        </div>
                        <h2 className="relative mt-auto max-w-md pt-40 text-[clamp(2.5rem,5vw,4.5rem)] font-bold uppercase leading-[0.88] tracking-tighter text-white md:pt-48">
                            {title}
                        </h2>
                        <p className="relative mt-4 max-w-xl text-[15px] leading-relaxed text-white/75 md:text-base">{lead}</p>
                    </Shell>

                    {values.map((v) => {
                        const Icon = ICONS[v.id] ?? Compass;
                        return (
                            <Shell key={v.id} className={SPAN[v.id]}>
                                <Icon
                                    aria-hidden="true"
                                    className="bento-ghost pointer-events-none absolute -bottom-6 -right-6 h-32 w-32 text-[#a3e635]/[0.07]"
                                    strokeWidth={1}
                                />
                                <span className="bento-icon relative mb-8 flex h-11 w-11 items-center justify-center rounded-xl border border-[#a3e635]/25 bg-[#a3e635]/[0.06] text-[#a3e635]">
                                    <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.5} />
                                </span>
                                <h3 className="relative mt-auto text-xl font-bold tracking-tight text-white md:text-2xl">{v.title}</h3>
                                <p className="relative mt-2 text-sm leading-relaxed text-white/70 md:text-[15px]">{v.line}</p>
                            </Shell>
                        );
                    })}
                </AnimScope>
            </div>
        </section>
    );
}

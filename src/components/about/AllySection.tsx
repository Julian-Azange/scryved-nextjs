import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Facebook, Globe, MessageCircle } from 'lucide-react';
import AnimScope from '@/src/components/motion/AnimScope';
import { ALIADOS, aliadoWhatsappLink, type Aliado } from '@/src/data/aliados';

/**
 * Aliado estratégico (Geo Amazonía S.A.S.). Componente de servidor:
 * - Logo con next/image y caja reservada (sin CLS). Si el archivo de public/aliados/ todavía no
 *   existe, se muestra un logotipo tipográfico del mismo tamaño (no queda una imagen rota).
 * - Fondo de curvas de nivel en verde (public/assets/textures/topo-lines.svg, cacheable): aparecen al entrar
 *   en pantalla y, al pasar el cursor, se desplazan lentamente (solo transform). Reduced motion: estáticas.
 * - Botones desde ALIADOS; "Visitar sitio web" solo si `website` tiene valor.
 */

const LOGO_BOX = { width: 200, height: 72 };

function hasPublicFile(src: string) {
    try {
        return fs.existsSync(path.join(process.cwd(), 'public', src));
    } catch {
        return false;
    }
}

function AllyCard({ ally }: { ally: Aliado }) {
    const t = useTranslations('Ally');
    const wa = aliadoWhatsappLink(ally);
    const logoReady = hasPublicFile(ally.logoOnDark);
    const wordmark = ally.name.replace(/\s*S\.A\.S\.?$/i, '').split(' ');
    const btn =
        'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a3e635]';

    return (
        <AnimScope as="article" className="ally group relative overflow-hidden rounded-[1.75rem] border border-[#a3e635]/20 bg-[#070907]">
            {/* Curvas de nivel: SVG estático cacheable (no va en el HTML); se mueve lentamente al pasar el cursor */}
            <div
                aria-hidden="true"
                className="ally-topo pointer-events-none absolute -inset-[6%] bg-cover bg-center"
                style={{ backgroundImage: 'url(/assets/textures/topo-lines.svg)' }}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070907] via-[#070907]/75 to-[#070907]/10" />

            <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-center md:gap-10 md:p-9">
                {/* Logo (caja reservada) */}
                <div className="flex shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#050505]/70 p-4" style={{ width: LOGO_BOX.width + 32, height: LOGO_BOX.height + 32 }}>
                    {logoReady ? (
                        <Image src={ally.logoOnDark} alt={ally.name} width={LOGO_BOX.width} height={LOGO_BOX.height} className="h-full w-full object-contain" />
                    ) : (
                        <span className="text-center font-bold uppercase leading-none tracking-[0.12em] text-white" style={{ width: LOGO_BOX.width, height: LOGO_BOX.height, display: 'grid', placeItems: 'center' }}>
                            {/* Logotipo tipográfico provisional (mismo tamaño que el logo): primera palabra + resto */}
                            <span>
                                <span className="block text-2xl">{wordmark[0]}</span>
                                <span className="block text-sm tracking-[0.35em] text-[#a3e635]">{wordmark.slice(1).join(' ')}</span>
                            </span>
                        </span>
                    )}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="mb-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-[#a3e635]">
                        <span className="h-px w-8 bg-[#a3e635]/60" />
                        {t('tag')}
                    </p>
                    <h3 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                        {t('name')} <span className="font-medium text-white/60">— {t('descriptor')}</span>
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/75 md:text-base">{t('line')}</p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                    {ally.facebook && (
                        <a href={ally.facebook} target="_blank" rel="noopener noreferrer" aria-label={t('facebook_label')} className={`${btn} border-white/15 text-white/85 hover:border-[#a3e635] hover:text-[#a3e635]`}>
                            <Facebook aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                            {t('facebook')}
                        </a>
                    )}
                    {wa && (
                        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={t('whatsapp_label')} className={`${btn} border-[#a3e635] bg-[#a3e635] text-[#050505] hover:bg-[#b9f25c]`}>
                            <MessageCircle aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                            {t('whatsapp')}
                        </a>
                    )}
                    {ally.website && (
                        <a href={ally.website} target="_blank" rel="noopener noreferrer" aria-label={t('website_label')} className={`${btn} border-white/15 text-white/85 hover:border-[#a3e635] hover:text-[#a3e635]`}>
                            <Globe aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
                            {t('website')}
                        </a>
                    )}
                </div>
            </div>
        </AnimScope>
    );
}

export default function AllySection() {
    return (
        <div className="grid gap-4">
            {ALIADOS.map((a) => (
                <AllyCard key={a.id} ally={a} />
            ))}
        </div>
    );
}

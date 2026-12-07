'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { whatsappLink } from '@/src/lib/site';
import Magnetic from '@/src/components/motion/Magnetic';

/**
 * "Cotizar proyecto": píldora lima con la foto de Julián. Un solo componente para el navbar de
 * escritorio y el menú móvil. Abre WhatsApp con un mensaje de cotización (Navbar.quote_whatsapp_msg).
 * - Punto de disponibilidad sobre la foto que pulsa (motion-safe: quieto con reduced motion).
 * - Destello que barre el botón y flecha que se desplaza: al pasar el cursor o con foco de teclado.
 * - Efecto magnético (Magnetic): solo con puntero fino y sin reduced motion.
 * Solo se anima transform y opacity.
 */
export default function QuoteButton({ size = 'sm', className, onNavigate }: { size?: 'sm' | 'lg'; className?: string; onNavigate?: () => void }) {
    const t = useTranslations('Navbar');
    const lg = size === 'lg';

    return (
        <Magnetic strength={0.25} className={className}>
            <a
                href={whatsappLink(t('quote_whatsapp_msg'))}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('quote_label')}
                onClick={onNavigate}
                className={cn(
                    'group relative isolate flex items-center overflow-hidden rounded-full bg-[#a3e635] font-semibold tracking-tight text-[#050505] shadow-[0_0_20px_rgba(163,230,53,0.18)] transition-[background-color,box-shadow] duration-300 hover:bg-[#b9f25c] hover:shadow-[0_0_32px_rgba(163,230,53,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a3e635]',
                    lg ? 'min-h-[56px] gap-3.5 py-2 pl-2 pr-6 text-base' : 'min-h-[40px] gap-2.5 py-1.5 pl-1.5 pr-4 text-[13px]',
                )}
            >
                {/* Destello que barre el botón */}
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-0 w-2/5 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/75 to-transparent opacity-0 transition-transform duration-0 group-hover:translate-x-[260%] group-hover:opacity-100 group-hover:duration-700 group-hover:ease-in-out group-focus-visible:translate-x-[260%] group-focus-visible:opacity-100 group-focus-visible:duration-700 motion-reduce:hidden"
                />

                {/* Foto de Julián + punto de disponibilidad */}
                <span className="relative z-[1] shrink-0">
                    <span className={cn('relative block overflow-hidden rounded-full bg-[#050505] ring-2 ring-[#050505]/10', lg ? 'h-10 w-10' : 'h-7 w-7')}>
                        <Image src="/assets/team/web/julian.webp" alt="" fill sizes={lg ? '40px' : '28px'} className="object-cover" />
                    </span>
                    <span aria-hidden="true" className={cn('absolute -bottom-0.5 -right-0.5 flex', lg ? 'h-3.5 w-3.5' : 'h-3 w-3')}>
                        <span className="absolute inset-0 rounded-full bg-[#22c55e] opacity-70 motion-safe:animate-ping" />
                        <span className="relative h-full w-full rounded-full border-2 border-[#a3e635] bg-[#22c55e]" />
                    </span>
                </span>

                <span className="relative z-[1] whitespace-nowrap">{t('quote_project')}</span>

                {/* Flecha que se desplaza */}
                <span aria-hidden="true" className={cn('relative z-[1] -ml-0.5 overflow-hidden', lg ? 'h-5 w-5' : 'h-4 w-4')}>
                    <ArrowUpRight className="absolute inset-0 h-full w-full transition-transform duration-500 ease-out group-hover:-translate-y-full group-hover:translate-x-full group-focus-visible:-translate-y-full group-focus-visible:translate-x-full" strokeWidth={2.25} />
                    <ArrowUpRight className="absolute inset-0 h-full w-full -translate-x-full translate-y-full transition-transform duration-500 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0" strokeWidth={2.25} />
                </span>
            </a>
        </Magnetic>
    );
}

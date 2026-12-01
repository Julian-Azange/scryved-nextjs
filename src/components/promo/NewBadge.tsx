'use client';

import { useTranslations } from 'next-intl';
import { antojoUrl } from '@/src/data/promos';

/** Insignia "Nuevo" que lleva a Antojo con UTM (portafolio | footer). Colores de Antojo. */
export default function NewBadge({ medium }: { medium: 'portafolio' | 'footer' }) {
    const t = useTranslations('Promo.antojo');
    return (
        <a
            href={antojoUrl(medium)}
            target="_blank"
            rel="noopener"
            aria-label={t('badge_label')}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB8B5B]"
            style={{ background: '#E9783F', color: '#0B0908' }}
        >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#0B0908]" />
            {t('badge')}
        </a>
    );
}

import { useLocale, useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import AboutHero from '@/src/components/about/AboutHero';
import FounderSpotlight from '@/src/components/about/FounderSpotlight';
import BrandIntro from '@/src/components/about/BrandIntro';
import MissionVision from '@/src/components/about/MissionVision';
import ValuesBento from '@/src/components/about/ValuesBento';
import AboutStats from '@/src/components/about/AboutStats';
import AboutWork from '@/src/components/about/AboutWork';
import AboutCTA from '@/src/components/about/AboutCTA';
import AboutSchema from '@/src/components/seo/AboutSchema';
import Team from '@/src/components/sections/Team';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'About' });
    const baseUrl = 'https://scryved.com';
    const localePath = locale === 'es' ? '' : `/${locale}`;
    const canonicalUrl = `${baseUrl}${localePath}/about`;

    return {
        title: t('meta_title'),
        description: t('meta_description'),
        alternates: {
            canonical: canonicalUrl,
            languages: { es: `${baseUrl}/about`, en: `${baseUrl}/en/about`, 'x-default': `${baseUrl}/about` },
        },
        openGraph: {
            url: canonicalUrl,
            title: t('meta_title'),
            description: t('meta_description'),
        },
    };
}

export default function AboutPage() {
    const t = useTranslations('About');
    const locale = useLocale();

    return (
        <main className="relative overflow-hidden text-white" style={{ background: '#050505' }}>
            <AboutSchema locale={locale} title={t('meta_title')} description={t('meta_description')} />
            {/* 1. Inicio · 2. Quién está detrás · 3. Qué es Scryved (cifras, misión y visión, valores) · 4. Equipo · 5. Trabajo y cierre */}
            <AboutHero />
            <FounderSpotlight />
            <BrandIntro />
            <AboutStats />
            <MissionVision />
            <ValuesBento
                tag={t('values_tag')}
                title={t('what_we_are_title')}
                lead={(t.raw('what_we_are') as string[])[1]}
                values={t.raw('values') as { id: string; title: string; line: string }[]}
            />
            <Team />
            <AboutWork />
            <AboutCTA />
        </main>
    );
}

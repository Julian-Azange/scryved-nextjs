import { useLocale, useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import AboutHero from '@/src/components/about/AboutHero';
import Identity from '@/src/components/about/Identity';
import AboutStats from '@/src/components/about/AboutStats';
import AboutWork from '@/src/components/about/AboutWork';
import AboutCTA from '@/src/components/about/AboutCTA';
import AboutSchema from '@/src/components/seo/AboutSchema';
import Manifesto from '@/src/components/about/Manifesto';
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

// La frase del manifiesto que se pinta en verde (la última: "…diseñada con intención").
const MANIFESTO_HIGHLIGHT = 6;

export default function AboutPage() {
    const t = useTranslations('About');
    const locale = useLocale();

    return (
        <main className="relative overflow-hidden text-white" style={{ background: '#050505' }}>
            <AboutSchema locale={locale} title={t('meta_title')} description={t('meta_description')} />
            <AboutHero />
            <Manifesto sentences={t.raw('philosophy') as string[]} tag={t('manifesto_tag')} highlightIndex={MANIFESTO_HIGHLIGHT} />
            <Identity />
            <AboutStats />
            <Team />
            <AboutWork />
            <AboutCTA />
        </main>
    );
}

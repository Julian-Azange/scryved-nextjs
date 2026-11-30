import { SITE } from '@/src/lib/site';

export const ORGANIZATION_ID = `${SITE.url}/#organization`;

/**
 * JSON-LD de /about: AboutPage cuya entidad principal es la organización (mismo @id que el
 * Organization global de LocalSchema). Datos legales desde src/lib/site.ts.
 * Sin reseñas, ratings, premios ni fechas: no hay datos verificados para eso.
 */
export default function AboutSchema({ locale, title, description }: { locale: string; title: string; description: string }) {
    const url = `${SITE.url}${locale === 'es' ? '' : `/${locale}`}/about`;

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        '@id': `${url}#webpage`,
        url,
        name: title,
        description,
        inLanguage: locale === 'en' ? 'en' : 'es-CO',
        isPartOf: { '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name },
        mainEntity: {
            '@type': 'Organization',
            '@id': ORGANIZATION_ID,
            name: SITE.name,
            legalName: SITE.legal.companyName,
            taxID: SITE.legal.nit,
            url: SITE.url,
            logo: `${SITE.url}/assets/logos/LOGO.png`,
            email: SITE.email,
            telephone: SITE.phoneE164,
            address: {
                '@type': 'PostalAddress',
                streetAddress: SITE.legal.streetAddress,
                addressLocality: SITE.city,
                addressRegion: SITE.region,
                addressCountry: SITE.country,
            },
            numberOfEmployees: { '@type': 'QuantitativeValue', value: 14 },
            sameAs: [SITE.social.instagram, SITE.social.facebook, SITE.social.tiktok],
        },
    };

    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}

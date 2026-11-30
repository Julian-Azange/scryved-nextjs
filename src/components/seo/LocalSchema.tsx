import { SITE } from '@/src/lib/site';

export default function LocalSchema() {
    const address = {
        "@type": "PostalAddress",
        "streetAddress": SITE.legal.streetAddress,
        "addressLocality": SITE.city,
        "addressRegion": SITE.region,
        "addressCountry": SITE.country
    };

    const orgSchema = {
        "@context": "https://schema.org",
        "@type": "Organization",
        // Mismo @id que AboutSchema: los buscadores unen ambos en una sola entidad.
        "@id": `${SITE.url}/#organization`,
        "name": SITE.name,
        "legalName": SITE.legal.companyName,
        "taxID": SITE.legal.nit,
        "url": SITE.url,
        "logo": `${SITE.url}/assets/logos/LOGO.png`,
        "email": SITE.email,
        "description": "Desarrollo de software a medida, aplicaciones web y móviles, plataformas SaaS y mantenimiento de computadores en Pitalito, Huila.",
        "address": address,
        "sameAs": [SITE.social.instagram, SITE.social.facebook, SITE.social.tiktok],
        "contactPoint": {
            "@type": "ContactPoint",
            "telephone": SITE.phoneE164,
            "contactType": "customer service",
            "availableLanguage": ["Spanish", "English"]
        }
    };

    const localBusinessSchema = {
        "@context": "https://schema.org",
        "@type": ["LocalBusiness", "ProfessionalService"],
        "name": "Scryved - Desarrollo de Software y Soporte Técnico",
        "image": `${SITE.url}/assets/logos/ICONO.png`,
        "url": SITE.url,
        "telephone": SITE.phoneE164,
        "email": SITE.email,
        "address": address,
        "areaServed": {
            "@type": "City",
            "name": "Pitalito"
        },
        "geo": {
            "@type": "GeoCoordinates",
            "latitude": 1.8537,
            "longitude": -76.0435
        },
        "makesOffer": [
            {
                "@type": "Offer",
                "itemOffered": {
                    "@type": "Service",
                    "name": "Desarrollo de Software a Medida"
                }
            },
            {
                "@type": "Offer",
                "price": "80000",
                "priceCurrency": "COP",
                "itemOffered": {
                    "@type": "Service",
                    "name": "Mantenimiento de Computadores"
                }
            },
            {
                "@type": "Offer",
                "itemOffered": {
                    "@type": "Service",
                    "name": "Desarrollo de Aplicaciones Web y Móviles"
                }
            }
        ],
        "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday"
            ],
            "opens": "08:00",
            "closes": "18:00"
        },
        "priceRange": "$$"
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
            />
        </>
    );
}

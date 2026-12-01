/**
 * Aliados estratégicos. Textos visibles en messages/*.json → Ally.
 * - Logos en public/aliados/ (versión clara para fondo oscuro y oscura para fondo claro).
 *   Si el archivo no existe todavía, la sección muestra un logotipo tipográfico del mismo tamaño.
 * - `website` vacío → el botón "Visitar sitio web" no aparece (listo para cuando tengan sitio).
 */

export type Aliado = {
    id: string;
    name: string;
    logoOnDark: string;
    logoOnLight: string;
    facebook?: string;
    whatsapp?: { number: string; message: string };
    website: string;
};

export const ALIADOS: Aliado[] = [
    {
        id: 'geo-amazonia',
        name: 'Geo Amazonía S.A.S.',
        logoOnDark: '/aliados/geo-amazonia-logo-claro.png',
        logoOnLight: '/aliados/geo-amazonia-logo-oscuro.png',
        facebook: 'https://www.facebook.com/GeoAmazoniaSAS',
        whatsapp: { number: '573216755238', message: 'Hola Geo Amazonía, los contacto desde el sitio de Scryved.' },
        website: '',
    },
];

export const aliadoWhatsappLink = (a: Aliado) =>
    a.whatsapp ? `https://wa.me/${a.whatsapp.number}?text=${encodeURIComponent(a.whatsapp.message)}` : null;

/**
 * Datos visuales del portafolio (URLs, colores, imágenes).
 * Los textos traducibles viven en messages/{es,en}.json → Portfolio.featured / Portfolio.archive,
 * enlazados por `id`.
 */

export type FeaturedLayout = 'wide' | 'narrow' | 'full';

export type FeaturedProject = {
    id: string;
    url: string;
    domain: string;
    flag: 'co' | 'pe';
    /** Color de marca del proyecto (acentos, brillos). */
    accent: string;
    /** Fondo de la tarjeta. */
    background: string;
    /** Tarjeta clara (texto oscuro) u oscura (texto claro). */
    tone: 'dark' | 'light';
    layout: FeaturedLayout;
    /** Captura principal de escritorio (dentro de un marco de navegador). */
    desktop: string;
    /** Captura secundaria que asoma detrás de la principal. */
    secondary?: string;
    /** Captura móvil (dentro de un marco de teléfono). */
    mobile?: string;
    /** Galería completa del modal, en orden. */
    gallery: string[];
};

const p = (project: string, file: string) => `/assets/projects/${project}/${file}.webp`;

export const featuredProjects: FeaturedProject[] = [
    {
        id: 'antojo',
        url: 'https://antojo.com.co',
        domain: 'antojo.com.co',
        flag: 'co',
        accent: '#f26a2e',
        background: 'radial-gradient(120% 90% at 85% 0%, #3a1608 0%, #160a05 45%, #0b0806 100%)',
        tone: 'dark',
        layout: 'wide',
        desktop: p('antojo', 'salon'),
        secondary: p('antojo', 'reportes'),
        mobile: p('antojo', 'carta-movil'),
        gallery: [p('antojo', 'salon'), p('antojo', 'reportes'), p('antojo', 'cocina'), p('antojo', 'carta-movil'), p('antojo', 'pedido-movil')],
    },
    {
        id: 'fonosalud',
        url: 'https://fonosalud.com.co',
        domain: 'fonosalud.com.co',
        flag: 'co',
        accent: '#3f46b8',
        background: 'radial-gradient(120% 90% at 10% 0%, #eef0ff 0%, #e3e7fb 45%, #d5dbf6 100%)',
        tone: 'light',
        layout: 'narrow',
        desktop: p('fonosalud', 'panel'),
        secondary: p('fonosalud', 'rutas'),
        mobile: p('fonosalud', 'movil'),
        gallery: [p('fonosalud', 'home'), p('fonosalud', 'panel'), p('fonosalud', 'rutas'), p('fonosalud', 'historia'), p('fonosalud', 'rips'), p('fonosalud', 'movil')],
    },
    {
        id: 'primecredit',
        url: 'https://primecredit.pe',
        domain: 'primecredit.pe',
        flag: 'pe',
        accent: '#a8741a',
        background: 'radial-gradient(120% 90% at 90% 0%, #fbf3e2 0%, #f3e8d2 50%, #e9dcc1 100%)',
        tone: 'light',
        layout: 'narrow',
        desktop: p('primecredit', 'simulador'),
        secondary: p('primecredit', 'inventario'),
        mobile: p('primecredit', 'portal-movil'),
        gallery: [p('primecredit', 'home'), p('primecredit', 'simulador'), p('primecredit', 'estado-cuenta'), p('primecredit', 'inventario'), p('primecredit', 'portal-movil')],
    },
    {
        id: 'freedom',
        url: 'https://freedomoficial.com',
        domain: 'freedomoficial.com',
        flag: 'co',
        accent: '#e8e8e8',
        background: 'linear-gradient(160deg, #161616 0%, #0b0b0b 55%, #050505 100%)',
        tone: 'dark',
        layout: 'wide',
        desktop: p('freedom', 'home'),
        secondary: p('freedom', 'catalogo'),
        mobile: p('freedom', 'movil'),
        gallery: [p('freedom', 'home'), p('freedom', 'catalogo'), p('freedom', 'producto'), p('freedom', 'freddy'), p('freedom', 'movil')],
    },
    {
        id: 'dulcemartina',
        url: 'https://dulcemartina.com',
        domain: 'dulcemartina.com',
        flag: 'co',
        accent: '#c0466f',
        background: 'radial-gradient(110% 120% at 0% 100%, #f9d9e4 0%, #f6e8e0 45%, #f8f1ea 100%)',
        tone: 'light',
        layout: 'full',
        desktop: p('dulcemartina', 'home'),
        secondary: p('dulcemartina', 'configurador'),
        mobile: p('dulcemartina', 'movil'),
        gallery: [p('dulcemartina', 'home'), p('dulcemartina', 'vitrina'), p('dulcemartina', 'configurador'), p('dulcemartina', 'movil')],
    },
];

export type ArchiveProject = {
    id: string;
    url: string;
    flag: 'co' | 'pe';
    thumbnail: string;
    gallery: string[];
};

const sites = (id: string) => [1, 2, 3, 4, 5].map((n) => `/assets/sites/${id}/${n}.png`);

export const archiveProjects: ArchiveProject[] = [
    { id: 'finanlock', url: 'https://finanlock.com', flag: 'pe', thumbnail: '/assets/mockups/finanlock.png', gallery: sites('finanlock') },
    { id: 'osmarpay', url: 'https://osmarpay.com', flag: 'co', thumbnail: '/assets/mockups/osmarpay.png', gallery: sites('osmarpay') },
    { id: 'smartpay', url: 'https://smartpay-oficial.com', flag: 'pe', thumbnail: '/assets/mockups/smartpay.png', gallery: [] },
    { id: 'gestor-studio', url: 'https://gestor-studio.osmarpay.com', flag: 'co', thumbnail: '/assets/mockups/gestor-studio.png', gallery: sites('gestor-studio') },
    { id: 'medusa', url: 'https://medusa.scryved.com', flag: 'co', thumbnail: '/assets/mockups/medusa.png', gallery: [] },
    { id: 'hotel', url: 'https://hotel-condado-pisco.vercel.app', flag: 'pe', thumbnail: '/assets/mockups/hotel-condado.png', gallery: [] },
    { id: 'urbano', url: 'https://urbano-frutas-exoticas.vercel.app', flag: 'co', thumbnail: '/assets/mockups/urbano.png', gallery: [] },
];

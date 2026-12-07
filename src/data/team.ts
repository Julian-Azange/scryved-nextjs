/**
 * Equipo de Scryved: datos que no dependen del idioma (nombre, foto, área, motivo y enlaces).
 * Los textos traducibles (cargo y profesión) viven en messages/*.json → Team.members[id].
 * Orden = orden de aparición. El primero es el fundador (FOUNDER_ID): en /about tiene su propio bloque.
 * Quien tiene retrato (portrait) gana peso visual en la composición del equipo.
 *
 * Enlaces: SOLO los que ya existían en el sitio (LinkedIn de Julián, Fabián y Tobías). No inventar otros.
 */

export type TeamArea = 'leadership' | 'web' | 'mobile' | 'fullstack' | 'backend' | 'data' | 'marketing' | 'design';

/** Motivo animado de la capa de detalle, según el cargo actual. */
export type TeamMotif = 'growth' | 'code' | 'mobile' | 'database' | 'circuit' | 'bezier' | 'spark';

export type TeamLink = { kind: 'linkedin' | 'github' | 'instagram' | 'website' | 'whatsapp' | 'email'; href: string };

export type TeamMember = {
    id: string;
    name: string;
    /** Foto WebP recortada (public/assets/team/web). null → avatar con iniciales. */
    photo: string | null;
    /** Retrato 4:5: tarjeta grande en la composición del equipo. */
    portrait?: string;
    area: TeamArea;
    motif: TeamMotif;
    links?: TeamLink[];
};

const web = (id: string) => `/assets/team/web/${id}.webp`;
const portrait = (id: string) => `/assets/team/web/${id}-portrait.webp`;

/**
 * Cargo → motivo (también sirve para integrantes futuros):
 * dirección/administración → gráfico que sube · desarrollo → llaves de código que se escriben ·
 * móvil → pantalla que se arma · datos → base de datos que se llena · arquitectura/electrónica → circuito que se ilumina ·
 * diseño → curva bézier que se dibuja · marketing → gráfico que sube · otro → destello genérico.
 */
export const MOTIF_BY_AREA: Record<TeamArea, TeamMotif> = {
    leadership: 'growth',
    web: 'code',
    fullstack: 'code',
    backend: 'code',
    mobile: 'mobile',
    data: 'database',
    marketing: 'growth',
    design: 'bezier',
};

export const team: TeamMember[] = [
    {
        id: 'julian',
        name: 'Julián Palomares',
        photo: web('julian'),
        portrait: portrait('julian'),
        area: 'leadership',
        motif: 'growth',
        links: [{ kind: 'linkedin', href: 'https://www.linkedin.com/in/julianazange' }],
    },
    {
        id: 'fabian',
        name: 'Fabián Ramos',
        photo: web('fabian'),
        portrait: portrait('fabian'),
        area: 'leadership',
        motif: 'code',
        links: [{ kind: 'linkedin', href: 'https://www.linkedin.com/in/fabian-ramos-dev' }],
    },
    {
        id: 'tobias',
        name: 'Tobías Lozano',
        photo: web('tobias'),
        portrait: portrait('tobias'),
        area: 'leadership',
        motif: 'circuit',
        links: [{ kind: 'linkedin', href: 'https://www.linkedin.com/in/tobias-lozano-florez' }],
    },
    { id: 'luis', name: 'Luis Montoya', photo: web('luis'), area: 'fullstack', motif: MOTIF_BY_AREA.fullstack },
    { id: 'juan', name: 'Juan Tobón', photo: web('juan'), area: 'mobile', motif: MOTIF_BY_AREA.mobile },
];

export const FOUNDER_ID = 'julian';

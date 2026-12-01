/**
 * Equipo de Scryved: datos que no dependen del idioma (nombre, foto, área, motivo y enlaces).
 * Los textos traducibles (cargo y profesión) viven en messages/*.json → Team.members[id].
 * Orden = orden de aparición. Los 3 primeros son el liderazgo y los únicos con enlaces.
 *
 * Enlaces: SOLO los que ya existían en el sitio (LinkedIn de los 3 líderes). No inventar otros.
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
    /** Retrato 4:5 para las tarjetas de liderazgo. */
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
 * móvil → pantalla que se arma · datos → base de datos que se llena · electrónica/CTO → circuito que se ilumina ·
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
        name: 'Julian Palomares',
        photo: web('julian'),
        portrait: portrait('julian'),
        area: 'leadership',
        motif: 'growth',
        links: [{ kind: 'linkedin', href: 'https://www.linkedin.com/in/julianazange' }],
    },
    {
        id: 'fabian',
        name: 'Fabian Ramos',
        photo: web('fabian'),
        portrait: portrait('fabian'),
        area: 'leadership',
        motif: 'growth',
        links: [{ kind: 'linkedin', href: 'https://www.linkedin.com/in/fabian-ramos-dev' }],
    },
    {
        id: 'tobias',
        name: 'Tobias Lozano',
        photo: web('tobias'),
        portrait: portrait('tobias'),
        area: 'leadership',
        motif: 'circuit',
        links: [{ kind: 'linkedin', href: 'https://www.linkedin.com/in/tobias-lozano-florez' }],
    },
    { id: 'luis', name: 'Luis Montoya', photo: web('luis'), area: 'web', motif: MOTIF_BY_AREA.web },
    { id: 'juan', name: 'Juan Tobon', photo: web('juan'), area: 'mobile', motif: MOTIF_BY_AREA.mobile },
    { id: 'orlando', name: 'Orlando Daza', photo: web('orlando'), area: 'fullstack', motif: MOTIF_BY_AREA.fullstack },
    { id: 'cristian', name: 'Cristian Aviles', photo: web('cristian'), area: 'fullstack', motif: MOTIF_BY_AREA.fullstack },
    { id: 'felipe', name: 'Felipe Facundo', photo: null, area: 'backend', motif: MOTIF_BY_AREA.backend },
    { id: 'hector', name: 'Hector Estrada', photo: web('hector'), area: 'fullstack', motif: MOTIF_BY_AREA.fullstack },
    { id: 'andres', name: 'Andres Velez', photo: web('andres'), area: 'marketing', motif: MOTIF_BY_AREA.marketing },
    { id: 'daniel', name: 'Daniel Murillo', photo: web('daniel'), area: 'mobile', motif: MOTIF_BY_AREA.mobile },
    { id: 'alex', name: 'Alex Cotrino', photo: web('alex'), area: 'fullstack', motif: MOTIF_BY_AREA.fullstack },
    { id: 'nicolas', name: 'Nicolas Peñafiel', photo: web('nicolas'), area: 'fullstack', motif: MOTIF_BY_AREA.fullstack },
    { id: 'yamson', name: 'Yamson Calapzu', photo: null, area: 'data', motif: MOTIF_BY_AREA.data },
];

export const LEADERSHIP_COUNT = 3;

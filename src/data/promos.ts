/**
 * Promociones del sitio. Para APAGAR una promo: `activo: false`. Para cambiar su vigencia: `hasta`
 * (fecha ISO, inclusive). Fuera de vigencia o inactiva, no se carga ningún código de la promo.
 */
export const PROMOS = {
    antojo: { activo: true, hasta: '2027-03-31' },
} as const;

export type PromoId = keyof typeof PROMOS;

/** ¿La promo está activa hoy? (`hasta` incluye todo ese día, hora local). */
export function promoVigente(id: PromoId, now: Date = new Date()) {
    const p = PROMOS[id];
    if (!p.activo) return false;
    const [y, m, d] = p.hasta.split('-').map(Number);
    return now.getTime() <= new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

const ANTOJO_URL = 'https://antojo.com.co/';

/** Enlace a Antojo con UTM (medium: modal | portafolio | footer). */
export const antojoUrl = (medium: 'modal' | 'portafolio' | 'footer') =>
    `${ANTOJO_URL}?utm_source=scryved&utm_medium=${medium}&utm_campaign=lanzamiento`;

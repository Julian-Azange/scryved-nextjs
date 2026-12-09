/**
 * Calendario de temporada (Navidad y Año Nuevo), en hora de Colombia (America/Bogota).
 *
 * getSeason(fecha) es la única fuente de verdad:
 * - decor: nieve, gorros y detalles, del 1 de diciembre al 6 de enero (Reyes), inclusive.
 * - loaderMessage: saludo especial del loader, o null (el loader de siempre):
 *     1–23 y 26–30 dic → 'holidays'  ("Felices fiestas")
 *     24–25 dic        → 'christmas' ("Feliz Navidad": en Colombia se celebra desde la noche del 24)
 *     31 dic           → 'nye'       ("Feliz fin de año" + "Gracias por este {year}")
 *     1–10 ene         → 'newyear'   ("Feliz Año Nuevo {year}")
 *   `year` es el año de la fecha en Bogotá (el 31 de dic de 2026 → 2026; el 1 de ene de 2027 → 2027).
 *
 * Este módulo no se importa desde el bundle inicial: lo carga `components/season/SeasonGate` con
 * import() solo dentro de la ventana de temporada (ver `seasonWindow.ts`). No tiene imports para que
 * las pruebas (node --test) lo carguen tal cual.
 */

export type LoaderKind = 'holidays' | 'christmas' | 'nye' | 'newyear';

export type LoaderMessage = { kind: LoaderKind; year: number };

export type Season = { decor: boolean; loaderMessage: LoaderMessage | null };

export const SEASON_TIME_ZONE = 'America/Bogota';

export const SEASON_OFF: Season = { decor: false, loaderMessage: null };

let formatter: Intl.DateTimeFormat | null = null;

/** Año, mes (1–12) y día de `date` en hora de Bogotá. */
export function bogotaDate(date: Date): { year: number; month: number; day: number } {
    formatter ??= new Intl.DateTimeFormat('en-US', { timeZone: SEASON_TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric' });
    const parts: Record<string, number> = {};
    for (const p of formatter.formatToParts(date)) if (p.type !== 'literal') parts[p.type] = Number(p.value);
    return { year: parts.year, month: parts.month, day: parts.day };
}

export function getSeason(date: Date): Season {
    if (Number.isNaN(date.getTime())) return SEASON_OFF;
    const { year, month, day } = bogotaDate(date);

    if (month === 12) {
        const kind: LoaderKind = day === 31 ? 'nye' : day === 24 || day === 25 ? 'christmas' : 'holidays';
        return { decor: true, loaderMessage: { kind, year } };
    }
    if (month === 1 && day <= 10) {
        return { decor: day <= 6, loaderMessage: { kind: 'newyear', year } };
    }
    return SEASON_OFF;
}

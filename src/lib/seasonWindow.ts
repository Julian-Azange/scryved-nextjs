/**
 * Filtro mínimo de temporada para el bundle inicial (lo usa `components/season/SeasonGate`).
 * Todo lo demás (season.ts y los componentes) se descarga con import() solo dentro de la ventana.
 *
 * - seasonNow(): la fecha que manda en el cliente, o null si la temporada está apagada.
 *     NEXT_PUBLIC_SEASON=off            → apaga todo.
 *     NEXT_PUBLIC_SEASON_DATE=2026-12-25 → simula esa fecha (al mediodía en Bogotá). También acepta
 *                                          una fecha y hora ISO completa (2026-12-31T23:30:00-05:00).
 *   Son variables NEXT_PUBLIC_: se fijan al compilar (`npm run dev` o `npm run build`).
 * - inSeasonWindow(fecha): del 1 de diciembre al 10 de enero en hora de Bogotá (UTC−5 fijo: Colombia
 *   no tiene horario de verano). Cubre exactamente los días en que getSeason() devuelve algo; las
 *   pruebas lo comprueban día por día.
 */

const BOGOTA_OFFSET_MS = 5 * 3600e3;

export function inSeasonWindow(date: Date) {
    const d = new Date(date.getTime() - BOGOTA_OFFSET_MS);
    const month = d.getUTCMonth();
    return month === 11 || (month === 0 && d.getUTCDate() <= 10);
}

export function parseSeasonDate(value: string) {
    return new Date(value.includes('T') ? value : `${value}T12:00:00-05:00`);
}

export function seasonNow(): Date | null {
    if (process.env.NEXT_PUBLIC_SEASON === 'off') return null;
    const sim = process.env.NEXT_PUBLIC_SEASON_DATE;
    return sim ? parseSeasonDate(sim) : new Date();
}

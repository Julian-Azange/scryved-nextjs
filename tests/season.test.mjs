// Pruebas del calendario de temporada. Correr con: npm test
// (node --test; Node ≥ 22.18 carga los .ts quitando los tipos).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSeason } from '../src/lib/season.ts';
import { inSeasonWindow, parseSeasonDate } from '../src/lib/seasonWindow.ts';

/** Mediodía en Bogotá del día dado. */
const bog = (iso) => new Date(`${iso}T12:00:00-05:00`);
const msg = (kind, year) => ({ kind, year });

const CASES = [
    ['2026-11-30', false, null],
    ['2026-12-01', true, msg('holidays', 2026)],
    ['2026-12-23', true, msg('holidays', 2026)],
    ['2026-12-24', true, msg('christmas', 2026)],
    ['2026-12-25', true, msg('christmas', 2026)],
    ['2026-12-26', true, msg('holidays', 2026)],
    ['2026-12-30', true, msg('holidays', 2026)],
    ['2026-12-31', true, msg('nye', 2026)],
    ['2027-01-01', true, msg('newyear', 2027)],
    ['2027-01-06', true, msg('newyear', 2027)],
    ['2027-01-07', false, msg('newyear', 2027)],
    ['2027-01-10', false, msg('newyear', 2027)],
    ['2027-01-11', false, null],
    ['2027-07-01', false, null],
];

for (const [day, decor, loaderMessage] of CASES) {
    test(`getSeason ${day}`, () => {
        assert.deepEqual(getSeason(bog(day)), { decor, loaderMessage });
    });
}

test('el año sale de la fecha (2027 → 2027, 2030 → 2030)', () => {
    assert.deepEqual(getSeason(bog('2027-12-31')).loaderMessage, msg('nye', 2027));
    assert.deepEqual(getSeason(bog('2030-01-01')).loaderMessage, msg('newyear', 2030));
});

test('bordes del día en hora de Bogotá, no en UTC', () => {
    // 31 dic 23:30 en Bogotá = 1 ene 04:30 UTC: sigue siendo fin de año de 2026.
    assert.deepEqual(getSeason(new Date('2027-01-01T04:30:00Z')).loaderMessage, msg('nye', 2026));
    // 1 ene 00:00 en Bogotá = 05:00 UTC: Año Nuevo 2027.
    assert.deepEqual(getSeason(new Date('2027-01-01T05:00:00Z')).loaderMessage, msg('newyear', 2027));
    // 30 nov 23:59 en Bogotá (1 dic UTC): todavía no hay temporada.
    assert.deepEqual(getSeason(new Date('2026-12-01T04:59:00Z')), { decor: false, loaderMessage: null });
    // 6 ene 23:59 en Bogotá (7 ene UTC): todavía hay decoración.
    assert.equal(getSeason(new Date('2027-01-07T04:59:00Z')).decor, true);
    // 10 ene 23:59 en Bogotá (11 ene UTC): todavía hay saludo.
    assert.deepEqual(getSeason(new Date('2027-01-11T04:59:00Z')).loaderMessage, msg('newyear', 2027));
    assert.equal(getSeason(new Date('2027-01-11T05:00:00Z')).loaderMessage, null);
    // 23 dic 23:59 → 24 dic 00:00 en Bogotá: cambia a Navidad.
    assert.equal(getSeason(new Date('2026-12-24T04:59:00Z')).loaderMessage.kind, 'holidays');
    assert.equal(getSeason(new Date('2026-12-24T05:00:00Z')).loaderMessage.kind, 'christmas');
});

test('fecha inválida → todo apagado', () => {
    assert.deepEqual(getSeason(new Date('nope')), { decor: false, loaderMessage: null });
});

test('la ventana del bundle inicial cubre exactamente los días con temporada (cada hora de 2 años)', () => {
    const start = Date.parse('2026-01-01T00:00:00Z');
    for (let t = start; t < start + 2 * 366 * 864e5; t += 3600e3) {
        const d = new Date(t);
        const s = getSeason(d);
        assert.equal(inSeasonWindow(d), s.decor || s.loaderMessage !== null, d.toISOString());
    }
});

test('NEXT_PUBLIC_SEASON_DATE: solo fecha → mediodía en Bogotá; también ISO completo', () => {
    assert.equal(parseSeasonDate('2026-12-25').toISOString(), '2026-12-25T17:00:00.000Z');
    assert.equal(parseSeasonDate('2026-12-31T23:30:00-05:00').toISOString(), '2027-01-01T04:30:00.000Z');
    assert.equal(getSeason(parseSeasonDate('2026-12-25')).loaderMessage.kind, 'christmas');
});

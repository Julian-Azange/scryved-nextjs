/**
 * Fuente display del saludo de temporada: Instrument Serif (Google Fonts, licencia SIL OFL 1.1),
 * solo el subconjunto latino, normal e itálica, peso 400. Archivos en public/fonts/.
 *
 * Por qué no next/font: Next pone el @font-face de next/font en el CSS inicial de la página aunque
 * solo lo importe un chunk diferido (+264 B de CSS y +37 B de JS fuera de temporada, medido). Aquí
 * la fuente se registra con la API FontFace desde el chunk de temporada: fuera de temporada no
 * existe ni un byte de ella, y en temporada se descarga sin precarga y con swap.
 *
 * Instrument Serif: serif editorial condensada con una itálica que encaja con los titulares en
 * itálica del sitio y que cabe grande incluso a 320 px (comparativa en la bitácora, R10 · Ajustes 2).
 */
export const SEASON_FONT = 'Scryved Season Serif';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

let loading: Promise<void> | null = null;

export function loadSeasonFont() {
    if (loading || typeof FontFace === 'undefined') return loading;
    const faces = [
        new FontFace(SEASON_FONT, "url(/fonts/instrument-serif-latin.woff2) format('woff2')", { style: 'normal', weight: '400', display: 'swap', unicodeRange: LATIN }),
        new FontFace(SEASON_FONT, "url(/fonts/instrument-serif-italic-latin.woff2) format('woff2')", { style: 'italic', weight: '400', display: 'swap', unicodeRange: LATIN }),
    ];
    loading = Promise.all(
        faces.map((f) => {
            document.fonts.add(f);
            return f.load();
        }),
    ).then(
        () => undefined,
        () => undefined, // sin la fuente se ve la serif de respaldo (Georgia)
    );
    return loading;
}

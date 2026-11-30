/**
 * Constantes de movimiento compartidas por todo el sitio.
 * Una sola curva de salida para las entradas y una de ida y vuelta para cortinas/máscaras:
 * así el ritmo se siente coherente en todas las secciones.
 */

/** Salida rápida y frenado largo (expo-out). Entradas de texto, imágenes y tarjetas. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Ida y vuelta marcada. Cortinas, máscaras y transiciones de pantalla completa. */
export const EASE_IN_OUT = [0.76, 0, 0.24, 1] as const;

/** Duraciones en segundos. En móvil se usa `mobile` (más cortas). */
export const DURATION = {
    fast: 0.45,
    base: 0.8,
    slow: 1.1,
    mobile: 0.55,
} as const;

/** Escalonado entre elementos hermanos. */
export const STAGGER = {
    letters: 0.025,
    words: 0.06,
    items: 0.08,
} as const;

/** Margen del viewport para disparar las entradas un poco antes de que el elemento sea visible. */
export const VIEWPORT = { once: true, margin: '0px 0px -12% 0px' } as const;

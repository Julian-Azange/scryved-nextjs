/**
 * Gorro navideño propio: cono rojo apagado con la punta caída, borde blanco y pompón.
 * Lienzo 64 × 56; la base del borde blanco está en y = 52 (HAT_BAND_Y), que es la línea que se
 * apoya sobre la cabeza o el logo. Para colocarlo, ver `placeHat` en Decor.tsx.
 */
export const HAT_RATIO = 56 / 64;
export const HAT_BAND_Y = 52 / 56;

export default function Hat() {
    return (
        <svg viewBox="0 0 64 56" aria-hidden="true" focusable="false">
            {/* Cono */}
            <path d="M7 43C9.5 27 21 8.5 39 6.2C47.5 5.2 53.5 9 57 16.5C52.5 14.6 47.6 15.4 45.4 19.4C48.6 27 53.5 35 58 43Z" fill="#a3342f" />
            {/* Sombra lateral */}
            <path d="M45.4 19.4C48.6 27 53.5 35 58 43H50.5C47.6 35.5 45 27.6 45.4 19.4Z" fill="#7a2420" />
            {/* Brillo suave */}
            <path d="M15 40C17.5 29 24.5 17 34.5 11.5" stroke="#c8554d" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".55" />
            {/* Borde blanco */}
            <rect x="3" y="38.5" width="58" height="13.5" rx="6.75" fill="#f2f1ec" />
            <path d="M8 45.2H56" stroke="#d9d7cf" strokeWidth="1" strokeLinecap="round" strokeDasharray="0.5 4" />
            {/* Pompón */}
            <circle cx="57" cy="17" r="6.2" fill="#f6f5f1" />
            <circle cx="55.3" cy="15.3" r="2" fill="#ffffff" />
        </svg>
    );
}

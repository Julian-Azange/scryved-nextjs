/**
 * Ilustraciones de Stats. Arrancan cuando su cifra termina de contar (usePlayback enabled):
 * hasta entonces están en pausa en su primer fotograma. Primero una secuencia corta
 * (sequence.css.ts, --scene-t) y luego un latido suave en bucle.
 * Con reduced motion: estado base = fotograma representativo (todo encendido, sin bucle).
 *
 * Va como texto dentro del chunk de JS (no como CSS Module): los CSS Modules de un dynamic()
 * terminan en el CSS inicial de la página y bloquean el render. Se inserta con
 * <style href precedence> de React 19, una sola vez aunque haya varias escenas.
 */

export const STATS_CSS = `
.tq-st-highlight {
    opacity: 0;
    transition: opacity 0.3s var(--scene-ease-out);
}

.tq-st-highlight[data-on='true'] {
    opacity: 1;
}

.tq-st-pinPulse,
.tq-st-wave {
    opacity: 0;
}

.tq-st-segLit {
    opacity: 0.85;
}

@media (prefers-reduced-motion: no-preference) {
    
    .tq-st-led {
        animation:
            st-led-on 0.45s var(--scene-ease-out) both,
            st-led-beat 3.2s ease-in-out infinite;
        animation-delay: calc(var(--i) * 70ms), calc(1.4s + var(--i) * 140ms);
    }

    
    .tq-st-pinPulse {
        animation: st-ripple 3s var(--scene-ease-out) infinite;
        animation-delay: calc(2.6s + var(--i) * 1.5s);
    }

    
    .tq-st-wave {
        animation: st-wave 3.6s ease-in-out infinite;
        animation-delay: calc(2.4s + var(--depth) * 260ms);
    }

    
    .tq-st-spin {
        animation: st-spin 48s linear infinite;
    }

    .tq-st-spinBack {
        animation: st-spin-back 48s linear infinite;
    }

    .tq-st-segLit {
        animation: st-seg 6s ease-in-out infinite;
        animation-delay: calc(1.2s + var(--i) * 1.5s);
    }
}

@keyframes st-led-on {
    from { opacity: 0.12; }
    to { opacity: 1; }
}

@keyframes st-led-beat {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.45; }
}

@keyframes st-ripple {
    0% { opacity: 0; transform: scale(0.4); }
    6% { opacity: 0.8; transform: scale(0.5); }
    40%, 100% { opacity: 0; transform: scale(2.4); }
}

@keyframes st-wave {
    0% { opacity: 0; }
    8% { opacity: 1; }
    22%, 100% { opacity: 0; }
}

@keyframes st-spin {
    to { transform: rotate(360deg); }
}

@keyframes st-spin-back {
    to { transform: rotate(-360deg); }
}

@keyframes st-seg {
    0% { opacity: 0.15; }
    5%, 24% { opacity: 1; }
    30%, 100% { opacity: 0.15; }
}
`;

export const STATS_STYLE_ID = 'tq-st';

/** Clases (mismo uso que un CSS Module). */
export const stats = {
    highlight: 'tq-st-highlight',
    led: 'tq-st-led',
    pinPulse: 'tq-st-pinPulse',
    segLit: 'tq-st-segLit',
    spin: 'tq-st-spin',
    spinBack: 'tq-st-spinBack',
    wave: 'tq-st-wave',
} as const;

/**
 * Secuencias compartidas por las escenas (Hero, Stats): keyframes cortos que empiezan en una
 * fracción de la escena. `.at` retrasa la pieza var(--d) × var(--scene-t)
 * (style --d: 0.4 → empieza al 40 %), así que todo escala si cambia la duración de la escena.
 *
 * Estado base = estado final (lo que se ve con prefers-reduced-motion).
 * Solo transform, opacity y stroke-dashoffset.
 *
 * Va como texto dentro del chunk de JS (no como CSS Module): los CSS Modules de un dynamic()
 * terminan en el CSS inicial de la página y bloquean el render. Se inserta con
 * <style href precedence> de React 19, una sola vez aunque haya varias escenas.
 */

export const SEQ_CSS = `
.tq-seq-fadeOut,
.tq-seq-ripple,
.tq-seq-spark {
    opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
    .tq-seq-at {
        animation-delay: calc(var(--scene-t) * var(--d, 0));
    }

    .tq-seq-fadeIn { animation-name: sc-fade-in; }
    .tq-seq-fadeOut { animation-name: sc-fade-out; }
    .tq-seq-draw { animation-name: sc-draw; }
    .tq-seq-rise { animation-name: sc-rise; }
    .tq-seq-drop { animation-name: sc-drop; }
    .tq-seq-slide { animation-name: sc-slide; }
    .tq-seq-write { animation-name: sc-write; }
    .tq-seq-grow { animation-name: sc-grow; }
    .tq-seq-popIn { animation-name: sc-pop-in; }
    .tq-seq-pulseOnce { animation-name: sc-pulse-once; }
    .tq-seq-ripple { animation-name: sc-ripple; }
    .tq-seq-spark { animation-name: sc-spark; }
    .tq-seq-blink { animation-name: sc-blink; }

}

@keyframes sc-fade-in {
    0% { opacity: 0; }
    10%, 100% { opacity: 1; }
}

@keyframes sc-fade-out {
    0% { opacity: 1; }
    10%, 100% { opacity: 0; }
}

@keyframes sc-draw {
    0% { stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-in-out); }
    28%, 100% { stroke-dashoffset: 0; }
}

@keyframes sc-rise {
    0% { opacity: 0; transform: translateY(6px); animation-timing-function: var(--scene-ease-out); }
    12%, 100% { opacity: 1; transform: translateY(0); }
}

@keyframes sc-drop {
    0% { opacity: 0; transform: translateY(-12px); animation-timing-function: var(--scene-ease-out); }
    13%, 100% { opacity: 1; transform: translateY(0); }
}

@keyframes sc-slide {
    0% { opacity: 0; transform: translateX(30px); animation-timing-function: var(--scene-ease-out); }
    14%, 100% { opacity: 1; transform: translateX(0); }
}

@keyframes sc-write {
    0% { transform: scaleX(0); animation-timing-function: var(--scene-ease-out); }
    12%, 100% { transform: scaleX(1); }
}

@keyframes sc-grow {
    0% { transform: scaleY(0); animation-timing-function: var(--scene-ease-out); }
    18%, 100% { transform: scaleY(1); }
}

@keyframes sc-pop-in {
    0% { opacity: 0; transform: scale(0.7); animation-timing-function: var(--scene-ease-out); }
    10%, 100% { opacity: 1; transform: scale(1); }
}

@keyframes sc-pulse-once {
    0% { transform: scale(1); animation-timing-function: var(--scene-ease-out); }
    6% { transform: scale(1.3); animation-timing-function: var(--scene-ease-in-out); }
    14%, 100% { transform: scale(1); }
}

@keyframes sc-ripple {
    0% { opacity: 0; transform: scale(0.3); }
    2% { opacity: 0.9; transform: scale(0.4); animation-timing-function: var(--scene-ease-out); }
    16%, 100% { opacity: 0; transform: scale(2.4); }
}

@keyframes sc-spark {
    0% { opacity: 0; transform: scale(0) rotate(0deg); animation-timing-function: var(--scene-ease-out); }
    5% { opacity: 1; transform: scale(1) rotate(45deg); }
    12%, 100% { opacity: 0; transform: scale(0.3) rotate(90deg); }
}

@keyframes sc-blink {
    0% { opacity: 0.15; }
    3% { opacity: 1; }
    6% { opacity: 0.35; }
    9%, 100% { opacity: 1; }
}
`;

export const SEQ_STYLE_ID = 'tq-seq';

/** Clases (mismo uso que un CSS Module). */
export const seq = {
    at: 'tq-seq-at',
    blink: 'tq-seq-blink',
    draw: 'tq-seq-draw',
    drop: 'tq-seq-drop',
    fadeIn: 'tq-seq-fadeIn',
    fadeOut: 'tq-seq-fadeOut',
    grow: 'tq-seq-grow',
    popIn: 'tq-seq-popIn',
    pulseOnce: 'tq-seq-pulseOnce',
    ripple: 'tq-seq-ripple',
    rise: 'tq-seq-rise',
    slide: 'tq-seq-slide',
    spark: 'tq-seq-spark',
    write: 'tq-seq-write',
} as const;

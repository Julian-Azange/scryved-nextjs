/**
 * Escenas del Hero. Cada escena es una secuencia de una sola pasada (.once de base.module.css)
 * que dura var(--scene-t), el mismo tiempo que su frase del slider (heroClock).
 *
 * Los keyframes cortos compartidos (aparecer, dibujar, caer, onda…) y `.at` están en
 * ../sequence.css.ts. Aquí solo van los propios de cada escena.
 *
 * Estilos base = fotograma final de cada escena: es lo que se ve con prefers-reduced-motion.
 * Solo transform, opacity y stroke-dashoffset.
 *
 * Va como texto dentro del chunk de JS (no como CSS Module): los CSS Modules de un dynamic()
 * terminan en el CSS inicial de la página y bloquean el render. Se inserta con
 * <style href precedence> de React 19, una sola vez aunque haya varias escenas.
 */

export const HERO_SCENES_CSS = `
.tq-hs-tapFinger,
.tq-hs-guide,
.tq-hs-scan,
.tq-hs-packet,
.tq-hs-pulse,
.tq-hs-nozzle,
.tq-hs-wind,
.tq-hs-sweep,
.tq-hs-dust,
.tq-hs-wireLayer {
    opacity: 0;
}

.tq-hs-windLine {
    stroke-dasharray: 8 5;
}

@media (prefers-reduced-motion: no-preference) {
    
    .tq-hs-webCursor { animation-name: sc-web-cursor; }
    .tq-hs-tapFinger { animation-name: sc-tap; }
    .tq-hs-knob { animation-name: sc-knob; }
    .tq-hs-ring { animation-name: sc-ring; }
    .tq-hs-roll { animation-name: sc-roll; }
    .tq-hs-sync { animation-name: sc-sync; }
    .tq-hs-drag { animation-name: sc-drag; }
    .tq-hs-guide { animation-name: sc-guide; }
    .tq-hs-scan { animation-name: sc-scan; }
    .tq-hs-wireLayer { animation-name: sc-wire; }
    .tq-hs-packet { animation-name: sc-packet; }
    .tq-hs-progress { animation-name: sc-progress; }
    .tq-hs-pulse { animation-name: sc-online; }
    .tq-hs-nozzle { animation-name: sc-nozzle; }
    .tq-hs-wind { animation-name: sc-wind; }
    .tq-hs-windLine { animation: sc-flow 0.35s linear infinite; }
    .tq-hs-dust { animation-name: sc-dust; }
    .tq-hs-fan { animation-name: sc-fan; }
    .tq-hs-sweep { animation-name: sc-sweep; }
}

@keyframes sc-web-cursor {
    0%, 40% { opacity: 0; transform: translate(-70px, 14px); }
    46% { opacity: 1; transform: translate(-70px, 14px); animation-timing-function: var(--scene-ease-in-out); }
    62% { transform: translate(0, 0) scale(1); }
    66% { transform: translate(0, 0) scale(0.84); }
    70%, 100% { opacity: 1; transform: translate(0, 0) scale(1); }
}

@keyframes sc-tap {
    0%, 56% { opacity: 0; transform: scale(1.5); }
    61% { opacity: 1; transform: scale(1); }
    65% { opacity: 1; transform: scale(0.8); }
    72%, 100% { opacity: 0; transform: scale(1); }
}

@keyframes sc-knob {
    0%, 72% { transform: translateX(-6px); animation-timing-function: var(--scene-ease-in-out); }
    80%, 100% { transform: translateX(0); }
}

@keyframes sc-ring {
    0%, 66% { stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-out); }
    86%, 100% { stroke-dashoffset: 0.25; }
}

@keyframes sc-roll {
    0%, 8% { transform: translateY(0); animation-timing-function: var(--scene-ease-out); }
    56%, 100% { transform: translateY(var(--to)); }
}

@keyframes sc-sync {
    0%, 14% { transform: rotate(0deg); animation-timing-function: var(--scene-ease-in-out); }
    68%, 100% { transform: rotate(540deg); }
}

@keyframes sc-drag {
    0%, 10% { opacity: 0; transform: translate(-76px, -48px); }
    16% { opacity: 1; transform: translate(-76px, -48px); animation-timing-function: var(--scene-ease-in-out); }
    44%, 100% { opacity: 1; transform: translate(0, 0); }
}

@keyframes sc-guide {
    0%, 34% { opacity: 0; }
    40%, 56% { opacity: 1; }
    62%, 100% { opacity: 0; }
}

@keyframes sc-scan {
    0%, 66% { opacity: 0; transform: translateX(0); }
    68% { opacity: 1; transform: translateX(0); animation-timing-function: var(--scene-ease-in-out); }
    84% { opacity: 1; transform: translateX(150px); }
    86%, 100% { opacity: 0; transform: translateX(150px); }
}

@keyframes sc-wire {
    0%, 70% { opacity: 1; }
    80%, 100% { opacity: 0; }
}

@keyframes sc-packet {
    0% { opacity: 0; transform: translateX(0); }
    4% { opacity: 1; transform: translateX(0); animation-timing-function: var(--scene-ease-in-out); }
    24% { opacity: 1; transform: translateX(var(--to)); }
    28%, 100% { opacity: 0; transform: translateX(var(--to)); }
}

@keyframes sc-progress {
    0%, 14% { transform: scaleX(0); animation-timing-function: var(--scene-ease-in-out); }
    70%, 100% { transform: scaleX(1); }
}

@keyframes sc-online {
    0%, 74% { opacity: 0; transform: scale(0.5); }
    76% { opacity: 0.8; transform: scale(0.6); animation-timing-function: var(--scene-ease-out); }
    88% { opacity: 0; transform: scale(2.6); }
    89% { opacity: 0; transform: scale(0.5); }
    90% { opacity: 0.8; transform: scale(0.6); animation-timing-function: var(--scene-ease-out); }
    100% { opacity: 0; transform: scale(2.6); }
}

@keyframes sc-nozzle {
    0% { opacity: 0; transform: translateX(-10px); animation-timing-function: var(--scene-ease-out); }
    8% { opacity: 1; transform: translateX(0); }
    40% { opacity: 1; transform: translateX(0); }
    46%, 100% { opacity: 0; transform: translateX(-10px); }
}

@keyframes sc-wind {
    0%, 10% { opacity: 0; transform: translateX(-20px); }
    13% { opacity: 1; transform: translateX(0); }
    40% { opacity: 1; transform: translateX(176px); }
    44%, 100% { opacity: 0; transform: translateX(192px); }
}

@keyframes sc-flow {
    to { stroke-dashoffset: -13; }
}

@keyframes sc-dust {
    0% { opacity: 1; transform: translate(0, 0) scale(1); animation-timing-function: cubic-bezier(0.5, 0, 0.75, 0); }
    10%, 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(0.5); }
}

@keyframes sc-fan {
    0% { transform: rotate(0deg); }
    40% { transform: rotate(60deg); }
    50% { transform: rotate(140deg); animation-timing-function: cubic-bezier(0.42, 0, 1, 1); }
    60% { transform: rotate(420deg); }
    100% { transform: rotate(1860deg); }
}

@keyframes sc-sweep {
    0%, 55% { opacity: 0; transform: translateX(0); }
    57% { opacity: 1; transform: translateX(0); animation-timing-function: var(--scene-ease-in-out); }
    72% { opacity: 1; transform: translateX(170px); }
    74%, 100% { opacity: 0; transform: translateX(170px); }
}

@media (prefers-reduced-motion: no-preference) {
    .tq-hs-progressBar {
        animation: sc-progress-bar var(--scene-t) linear both;
    }
}

@keyframes sc-progress-bar {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
}
`;

export const HERO_SCENES_STYLE_ID = 'tq-hs';

/** Clases (mismo uso que un CSS Module). */
export const heroScenes = {
    drag: 'tq-hs-drag',
    dust: 'tq-hs-dust',
    fan: 'tq-hs-fan',
    guide: 'tq-hs-guide',
    knob: 'tq-hs-knob',
    nozzle: 'tq-hs-nozzle',
    packet: 'tq-hs-packet',
    progress: 'tq-hs-progress',
    progressBar: 'tq-hs-progressBar',
    pulse: 'tq-hs-pulse',
    ring: 'tq-hs-ring',
    roll: 'tq-hs-roll',
    scan: 'tq-hs-scan',
    sweep: 'tq-hs-sweep',
    sync: 'tq-hs-sync',
    tapFinger: 'tq-hs-tapFinger',
    webCursor: 'tq-hs-webCursor',
    wind: 'tq-hs-wind',
    windLine: 'tq-hs-windLine',
    wireLayer: 'tq-hs-wireLayer',
} as const;

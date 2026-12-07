/**
 * "De la intención al producto" (hero de /about). Una sola línea de tiempo de var(--scene-t)
 * (10 s) compartida por todas las piezas, en bucle:
 *   0–4 %    lienzo vacío
 *   4–20 %   la intención: un trazo a mano alzada se dibuja y la plumilla lo sigue
 *   18–32 %  la retícula y el wireframe se trazan en línea recta; el boceto se desvanece
 *   38–58 %  la interfaz se arma: rellenos, textos que se escriben, imagen y gráfica lima
 *   50–66 %  el cursor pulsa "Publicar": onda y botón lima
 *   64–78 %  check y destellos
 *   78–90 %  pausa en el resultado
 *   90–97 %  todo se desvanece y vuelve a empezar
 *
 * Estado base = fotograma final (la interfaz terminada con su check): es lo que se ve con
 * prefers-reduced-motion, porque las animaciones solo se declaran sin esa preferencia.
 * Escalonado: `--o` (fracción del ciclo) se convierte en un retraso negativo, que desplaza la fase
 * de todas las vueltas por igual (un retraso positivo solo movería la primera).
 * Solo transform, opacity y stroke-dashoffset.
 *
 * Va como texto en el chunk diferido (no como CSS Module): ver tech/sequence.css.ts.
 */

/** Trazo de la intención: puntos de paso (lienzo 400 × 300), suavizados con Catmull-Rom. */
export const SKETCH_POINTS: [number, number][] = [
    [82, 96],
    [146, 72],
    [238, 80],
    [318, 98],
    [304, 148],
    [214, 166],
    [124, 156],
    [98, 204],
    [176, 236],
    [282, 226],
    [322, 204],
];

/** Path SVG suave que pasa por todos los puntos (Catmull-Rom → cúbicas de Bézier). */
export function sketchPath(points = SKETCH_POINTS) {
    let d = `M${points[0][0]} ${points[0][1]}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[Math.max(0, i - 1)];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[Math.min(points.length - 1, i + 2)];
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return d;
}

/** Plumilla: recorre los mismos puntos en el tramo 4–20 %, repartidos por la longitud acumulada. */
function penKeyframes(points = SKETCH_POINTS, from = 4, to = 20) {
    const seg = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
    const total = seg.reduce((a, b) => a + b, 0);
    let acc = 0;
    const frames = points.map((p, i) => {
        if (i > 0) acc += seg[i - 1];
        const pct = from + (acc / total) * (to - from);
        return `${pct.toFixed(2)}% { transform: translate(${p[0]}px, ${p[1]}px); }`;
    });
    const [x0, y0] = points[0];
    const [xn, yn] = points[points.length - 1];
    return `@keyframes in-pen-path {
    0% { transform: translate(${x0}px, ${y0}px); }
    ${frames.join('\n    ')}
    100% { transform: translate(${xn}px, ${yn}px); }
}`;
}

const P = 'tq-in-';

export const INTENT_CSS = `
.${P}sketch, .${P}pen, .${P}cursor, .${P}ripple, .${P}spark { opacity: 0; }

@media (prefers-reduced-motion: no-preference) {
    .${P}o { animation-delay: calc(var(--scene-t) * (var(--o, 0) - 1)); }

    .${P}build { animation-name: in-build; }
    .${P}sketch { animation-name: in-sketch; }
    .${P}penPath { animation-name: in-pen-path; }
    .${P}pen { animation-name: in-pen; }
    .${P}grid { animation-name: in-grid; }
    .${P}wire { animation-name: in-wire; }
    .${P}fill { animation-name: in-fill; }
    .${P}write { animation-name: in-write; }
    .${P}pop { animation-name: in-pop; }
    .${P}chart { animation-name: in-chart; }
    .${P}cursor { animation-name: in-cursor; }
    .${P}ripple { animation-name: in-ripple; }
    .${P}cta { animation-name: in-cta; }
    .${P}ctaText { animation-name: in-cta-text; }
    .${P}checkRing { animation-name: in-check-ring; }
    .${P}check { animation-name: in-check; }
    .${P}spark { animation-name: in-spark; }
}

/* Salida común: la construcción entera se desvanece al final del ciclo. */
@keyframes in-build {
    0%, 89% { opacity: 1; }
    96%, 100% { opacity: 0; }
}

@keyframes in-sketch {
    0%, 4% { opacity: 1; stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-in-out); }
    20% { opacity: 1; stroke-dashoffset: 0; }
    24% { opacity: 1; stroke-dashoffset: 0; animation-timing-function: var(--scene-ease-in-out); }
    34%, 100% { opacity: 0; stroke-dashoffset: 0; }
}

${penKeyframes()}

@keyframes in-pen {
    0%, 3% { opacity: 0; }
    5%, 20% { opacity: 1; }
    25%, 100% { opacity: 0; }
}

@keyframes in-grid {
    0%, 17% { stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-in-out); }
    29%, 100% { stroke-dashoffset: 0; }
}

@keyframes in-wire {
    0%, 21% { stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-in-out); }
    32%, 100% { stroke-dashoffset: 0; }
}

@keyframes in-fill {
    0%, 37% { opacity: 0; animation-timing-function: var(--scene-ease-out); }
    44%, 100% { opacity: 1; }
}

@keyframes in-write {
    0%, 39% { transform: scaleX(0); animation-timing-function: var(--scene-ease-out); }
    47%, 100% { transform: scaleX(1); }
}

@keyframes in-pop {
    0%, 41% { opacity: 0; transform: scale(0.6); animation-timing-function: var(--scene-ease-out); }
    47%, 100% { opacity: 1; transform: scale(1); }
}

@keyframes in-chart {
    0%, 47% { stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-in-out); }
    58%, 100% { stroke-dashoffset: 0; }
}

/* El cursor entra desde abajo a la derecha, se posa en "Publicar", pulsa y se va. */
@keyframes in-cursor {
    0%, 50% { opacity: 0; transform: translate(56px, 34px); animation-timing-function: var(--scene-ease-out); }
    52% { opacity: 1; transform: translate(56px, 34px); animation-timing-function: var(--scene-ease-in-out); }
    58% { opacity: 1; transform: translate(0, 0); }
    60% { opacity: 1; transform: translate(0, 0) scale(0.88); }
    62% { opacity: 1; transform: translate(0, 0) scale(1); }
    74% { opacity: 1; transform: translate(0, 0); animation-timing-function: var(--scene-ease-in-out); }
    80%, 100% { opacity: 0; transform: translate(18px, 12px); }
}

@keyframes in-ripple {
    0%, 59% { opacity: 0; transform: scale(0.4); }
    60% { opacity: 0.9; transform: scale(0.45); animation-timing-function: var(--scene-ease-out); }
    70%, 100% { opacity: 0; transform: scale(2.2); }
}

@keyframes in-cta {
    0%, 59% { transform: scaleX(0); animation-timing-function: var(--scene-ease-out); }
    64%, 100% { transform: scaleX(1); }
}

@keyframes in-cta-text {
    0%, 61% { opacity: 0; }
    65%, 100% { opacity: 1; }
}

@keyframes in-check-ring {
    0%, 64% { opacity: 0; transform: scale(0.6); animation-timing-function: var(--scene-ease-out); }
    68% { opacity: 1; transform: scale(1.12); animation-timing-function: var(--scene-ease-in-out); }
    71%, 100% { opacity: 1; transform: scale(1); }
}

@keyframes in-check {
    0%, 66% { stroke-dashoffset: 1; animation-timing-function: var(--scene-ease-in-out); }
    72%, 100% { stroke-dashoffset: 0; }
}

@keyframes in-spark {
    0%, 68% { opacity: 0; transform: scale(0) rotate(0deg); animation-timing-function: var(--scene-ease-out); }
    71% { opacity: 1; transform: scale(1) rotate(45deg); }
    77%, 100% { opacity: 0; transform: scale(0.3) rotate(90deg); }
}
`;

export const INTENT_STYLE_ID = 'tq-intent';

/** Clases (mismo uso que un CSS Module). */
export const intent = {
    o: `${P}o`,
    build: `${P}build`,
    sketch: `${P}sketch`,
    penPath: `${P}penPath`,
    pen: `${P}pen`,
    grid: `${P}grid`,
    wire: `${P}wire`,
    fill: `${P}fill`,
    write: `${P}write`,
    pop: `${P}pop`,
    chart: `${P}chart`,
    cursor: `${P}cursor`,
    ripple: `${P}ripple`,
    cta: `${P}cta`,
    ctaText: `${P}ctaText`,
    checkRing: `${P}checkRing`,
    check: `${P}check`,
    spark: `${P}spark`,
} as const;

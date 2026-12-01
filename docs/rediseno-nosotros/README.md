# Rediseño visual de "Nosotros"

Capturas de página completa (Chromium, `next start`, sin loader ni banner de cookies):

| | Móvil (390 px) | Escritorio (1440 px) |
|---|---|---|
| Antes (commit `0730300`) | `antes-390.jpg` | `antes-1440.jpg` |
| Después | `despues-390.jpg` | `despues-1440.jpg` |

## Lighthouse móvil `/about` — antes vs después

11 pasadas de cada versión, intercaladas (antes, después, antes…), mismo equipo y mismo `.env`
(Google Analytics activo en ambas). Lighthouse 12, perfil móvil por defecto (Moto G Power, 4G lento
simulado, CPU ×4). Datos crudos: `lighthouse-movil-antes-despues.json`.

| | Rendimiento (mediana) | Rendimiento (media) | Accesibilidad | LCP | LCP observado | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Antes | 55 | 55.2 | 100 | 5.87 s | 1.05 s | 510 ms | 0 |
| Después | 54 | 55.5 | 100 | 5.93 s | 1.09 s | 549 ms | 0 |

La dispersión entre pasadas es de ±5 puntos (antes: 44–61; después: 51–60), así que las dos versiones
empatan en rendimiento dentro del ruido (media +0.3, mediana −1). Accesibilidad 100 en ambas y CLS 0.

## Qué se cuidó para no empeorar el rendimiento
- Animaciones solo con `transform`, `opacity` y `stroke-dashoffset`; arrancan al entrar en pantalla y se pausan fuera (`AnimScope`).
- Los bucles decorativos (pulsos del grafo, ilustraciones, anillos) esperan a que el hilo principal esté libre (`requestIdleCallback`).
- El SVG del grafo se monta en tiempo libre (la caja tiene proporción fija: sin CLS) y el titular sale pintado del servidor.
- La capa de detalle de cada integrante (motivo, cargo, enlaces) se monta la primera vez que se va a mostrar.
- Las curvas de nivel del aliado son un SVG estático cacheable (`/assets/textures/topo-lines.svg`), no van en el HTML.
- La inclinación 3D usa variables CSS (sin resortes por tarjeta) y solo existe con puntero fino.

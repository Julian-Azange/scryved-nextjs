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

---

## Ronda 5 — Misión y visión editorial + modal de Antojo

### Capturas
| | Móvil (390 px) | Escritorio (1440 px) |
|---|---|---|
| Misión y visión — antes (tarjetas) | `mision-vision-antes-390.jpg` | `mision-vision-antes-1440.jpg` |
| Misión y visión — después | `mision-vision-despues-390.jpg` | `mision-vision-despues-1440.jpg` |
| Modal de Antojo | `promo-antojo-mobile-390.png` (bottom sheet) | `promo-antojo-desktop-1440.png` |

La captura "después" de escritorio muestra el efecto a mitad de recorrido: la misión ya encendida y la visión encendiéndose palabra por palabra.

### Lighthouse móvil — antes (commit `bfa1a97`) vs después
Datos crudos: `lighthouse-movil-ronda5.json`.

9 pasadas de cada versión y página, intercaladas, mismo equipo y mismo `.env` (GA activo).

| | Rendimiento (mediana) | Rendimiento (media) | Accesibilidad | LCP observado | TBT | CLS |
|---|---|---|---|---|---|---|
| Portada `/` antes | 46 | 46.4 | 95 | 1.51 s | 973 ms | 0 |
| Portada `/` después | 46 | 46.8 | 95 | 1.56 s | 960 ms | 0 |
| `/about` antes | 52 | 53.2 | 100 | 1.08 s | 730 ms | 0 |
| `/about` después | 55 | 53.1 | 100 | 1.14 s | 637 ms | 0 |

La primera medición mostró que importar el modal en el primer momento libre subía el TBT de la portada
(+139 ms); ahora el `requestIdleCallback` se programa 6 s después de `load` y la portada queda igual o mejor.
La accesibilidad 95 de la portada ya era así antes (no cambia con esta ronda).

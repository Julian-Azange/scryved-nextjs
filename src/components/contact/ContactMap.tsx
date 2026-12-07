'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import type { Map as MLMap, StyleSpecification } from 'maplibre-gl';
import { SITE, whatsappLink } from '@/src/lib/site';

/**
 * Mapa de contacto con la identidad de Scryved (MapLibre GL + OpenFreeMap, sin clave ni facturación).
 * - Carga diferida: maplibre-gl y su CSS se importan solo cuando la sección se acerca (IntersectionObserver).
 * - Estilo base "liberty" recoloreado en tiempo de ejecución (try/catch por capa): fondo casi negro,
 *   agua verde muy oscuro, vías grises con las principales en verde apagado, edificios 3D verde oscuro,
 *   etiquetas gris claro con halo oscuro y menos íconos de POI.
 * - `styleimagemissing` registra un píxel transparente para los sprites que faltan (sin avisos en consola).
 * - Entrada: flyTo desde una vista alejada de Pitalito hasta la sede con inclinación y giro; luego rota
 *   muy lento hasta que alguien interactúa. Nada de esto con reduced motion.
 * - scrollZoom desactivado (la rueda no atrapa el scroll); en táctil, gestos con dos dedos.
 */

const HQ: [number, number] = [-76.035523, 1.85053];
const STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

const COPY = {
    es: { directions: 'Cómo llegar', whatsapp: 'WhatsApp', hq: 'SCRYVED HQ', loading: 'Cargando mapa…', label: 'Mapa de la sede de Scryved en Pitalito, Huila' },
    en: { directions: 'Get directions', whatsapp: 'WhatsApp', hq: 'SCRYVED HQ', loading: 'Loading map…', label: 'Map of Scryved headquarters in Pitalito, Huila' },
} as const;

const C = {
    land: '#070807',
    landAlt: '#0a0d0a',
    park: '#0b120b',
    water: '#0a1f12',
    waterLine: '#0e2a17',
    roadMinor: '#1d201d',
    roadSecondary: '#2b2f2b',
    roadMajor: '#4a6a1f',
    casing: '#050605',
    building: '#0f1a0c',
    buildingOutline: '#2c4a16',
    extrusion: '#14240f',
    label: '#c8c8c8',
    labelDim: '#8a8f8a',
    halo: '#050505',
};

/**
 * Recolorea el estilo con la marca ANTES de crear el mapa (sin destello de los colores originales).
 * Cada capa en try/catch: si algo no encaja, se deja como viene.
 */
function brandStyle(style: StyleSpecification): StyleSpecification {
    type AnyLayer = { id: string; type: string; paint?: Record<string, unknown>; layout?: Record<string, unknown> };
    for (const raw of style.layers) {
        const layer = raw as unknown as AnyLayer;
        const id = layer.id;
        const paint = (layer.paint ??= {});
        const layout = (layer.layout ??= {});
        try {
            switch (layer.type) {
                case 'background':
                    paint['background-color'] = C.land;
                    break;
                case 'raster':
                    paint['raster-saturation'] = -1;
                    paint['raster-brightness-max'] = 0.12;
                    paint['raster-opacity'] = 0.35;
                    break;
                case 'fill':
                    delete paint['fill-pattern'];
                    if (id === 'water') paint['fill-color'] = C.water;
                    else if (id === 'building') {
                        paint['fill-color'] = C.building;
                        paint['fill-outline-color'] = C.buildingOutline;
                    } else if (/park|wood|grass|wetland/.test(id)) {
                        paint['fill-color'] = C.park;
                        paint['fill-opacity'] = 0.8;
                    } else if (/road_area/.test(id)) {
                        paint['fill-color'] = C.roadMinor;
                    } else {
                        paint['fill-color'] = C.landAlt;
                        paint['fill-opacity'] = 0.7;
                    }
                    break;
                case 'fill-extrusion':
                    paint['fill-extrusion-color'] = C.extrusion;
                    paint['fill-extrusion-opacity'] = 0.9;
                    paint['fill-extrusion-vertical-gradient'] = true;
                    // Algunos edificios no traen altura: sin coalesce, MapLibre avisa
                    // "Expected value to be of type number, but found null".
                    paint['fill-extrusion-height'] = ['coalesce', ['get', 'render_height'], 0];
                    paint['fill-extrusion-base'] = ['coalesce', ['get', 'render_min_height'], 0];
                    break;
                case 'line':
                    delete paint['line-pattern'];
                    if (/hatching/.test(id)) layout.visibility = 'none';
                    else if (/waterway/.test(id)) paint['line-color'] = C.waterLine;
                    else if (/casing/.test(id)) paint['line-color'] = C.casing;
                    else if (/motorway|trunk_primary/.test(id)) paint['line-color'] = C.roadMajor;
                    else if (/secondary_tertiary/.test(id)) paint['line-color'] = C.roadSecondary;
                    else if (/rail/.test(id)) paint['line-color'] = '#1a1c1a';
                    else if (/boundary/.test(id)) paint['line-color'] = '#2f332f';
                    else if (/park_outline/.test(id)) paint['line-color'] = '#122012';
                    else paint['line-color'] = C.roadMinor;
                    break;
                case 'symbol':
                    if (/^poi_r(7|20)$|^poi_transit$|one_way_arrow|shield/.test(id)) {
                        // Menos íconos: solo se dejan los POI más relevantes (poi_r1).
                        layout.visibility = 'none';
                        break;
                    }
                    paint['text-color'] = /^poi|highway-name-(path|minor)/.test(id) ? C.labelDim : C.label;
                    paint['text-halo-color'] = C.halo;
                    paint['text-halo-width'] = 1.4;
                    paint['text-halo-blur'] = 0.5;
                    if (/^poi/.test(id)) paint['icon-opacity'] = 0.55;
                    break;
            }
        } catch {
            /* capa desconocida: se deja como viene */
        }
    }
    return style;
}

function buildMarker() {
    const wrap = document.createElement('div');
    wrap.className = 'scry-marker';
    wrap.setAttribute('aria-label', 'Scryved HQ');
    wrap.innerHTML =
        '<span class="scry-marker-glow"></span>' +
        '<span class="scry-marker-ring"></span>' +
        '<span class="scry-marker-ring scry-marker-ring--late"></span>' +
        '<span class="scry-marker-icon"></span>';
    return wrap;
}

function popupHtml(t: (typeof COPY)['es'] | (typeof COPY)['en'], waText: string) {
    const directions = `https://www.google.com/maps/dir/?api=1&destination=${HQ[1]},${HQ[0]}`;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `
        <div class="scry-popup">
            <p class="scry-popup-title"><span></span>${t.hq}</p>
            <p class="scry-popup-address">${esc(SITE.legal.address)}</p>
            <div class="scry-popup-actions">
                <a href="${directions}" target="_blank" rel="noopener noreferrer" class="scry-popup-btn scry-popup-btn--primary">${t.directions}</a>
                <a href="${whatsappLink(waText)}" target="_blank" rel="noopener noreferrer" class="scry-popup-btn">${t.whatsapp}</a>
            </div>
        </div>`;
}

export default function ContactMap({ className }: { className?: string }) {
    const locale = useLocale();
    const t = locale === 'en' ? COPY.en : COPY.es;
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<MLMap | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let cancelled = false;
        let rotateRaf = 0;
        let visible = false;
        let rotating = false;
        let introDone = false;
        const cleanups: (() => void)[] = [];

        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const touch = window.matchMedia('(pointer: coarse)').matches;
        const mobile = window.matchMedia('(max-width: 767px)').matches;

        const stopRotation = () => {
            rotating = false;
            cancelAnimationFrame(rotateRaf);
            rotateRaf = 0;
        };
        const rotate = () => {
            const map = mapRef.current;
            if (!map || !rotating || !visible) {
                rotateRaf = 0;
                return;
            }
            map.setBearing(map.getBearing() + 0.035);
            rotateRaf = requestAnimationFrame(rotate);
        };
        const startRotation = () => {
            if (reduce || mobile || !visible || rotateRaf) return;
            rotating = true;
            rotateRaf = requestAnimationFrame(rotate);
        };

        const init = async () => {
            const [{ default: maplibregl }] = await Promise.all([
                import('maplibre-gl'),
                import('./maplibre-css'),
            ]);
            if (cancelled || mapRef.current) return;

            const start = reduce
                ? { center: HQ, zoom: 16.2, pitch: 55, bearing: -25 }
                : { center: [HQ[0] + 0.012, HQ[1] - 0.02] as [number, number], zoom: 11.6, pitch: 0, bearing: 0 };

            // Se descarga el estilo y se recolorea antes de crear el mapa.
            const style = brandStyle((await (await fetch(STYLE_URL)).json()) as StyleSpecification);
            if (cancelled || mapRef.current) return;

            const map = new maplibregl.Map({
                container,
                style,
                ...start,
                scrollZoom: false,
                cooperativeGestures: touch,
                attributionControl: { compact: true },
                dragRotate: !touch,
                pitchWithRotate: !touch,
                maxPitch: 70,
                fadeDuration: 150,
            });
            mapRef.current = map;

            // Sprites que el estilo pide y no existen: un píxel transparente (sin avisos en consola).
            map.on('styleimagemissing', (e: { id: string }) => {
                if (!map.hasImage(e.id)) map.addImage(e.id, { width: 1, height: 1, data: new Uint8Array(4) });
            });

            map.addControl(new maplibregl.NavigationControl({ showCompass: !touch, visualizePitch: true }), 'bottom-right');

            const popup = new maplibregl.Popup({ offset: 30, closeButton: false, maxWidth: '260px', className: 'scry-popup-wrap', focusAfterOpen: false }).setHTML(
                popupHtml(t, locale === 'en' ? 'Hi Scryved! I saw your location on the website.' : '¡Hola Scryved! Vi su ubicación en la página.'),
            );
            const markerEl = buildMarker();
            const marker = new maplibregl.Marker({ element: markerEl, anchor: 'center' }).setLngLat(HQ).setPopup(popup).addTo(map);
            const openPopup = () => {
                if (!popup.isOpen()) marker.togglePopup();
            };
            // Clic/teclado en el marcador abre/cierra el popup (sin depender del 'click' interno del mapa).
            markerEl.tabIndex = 0;
            markerEl.setAttribute('role', 'button');
            markerEl.addEventListener('click', (e) => {
                e.stopPropagation();
                marker.togglePopup();
            });
            markerEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    marker.togglePopup();
                }
            });

            // Cualquier interacción del usuario detiene la rotación para siempre.
            const userStop = () => stopRotation();
            ['mousedown', 'touchstart', 'wheel', 'dragstart'].forEach((ev) => map.on(ev as 'mousedown', userStop));

            const intro = () => {
                if (introDone) return;
                introDone = true;
                if (reduce) return;
                map.flyTo({
                    center: HQ,
                    zoom: mobile ? 15.8 : 16.4,
                    pitch: mobile ? 50 : 60,
                    bearing: -35,
                    duration: mobile ? 3200 : 4600,
                    curve: 1.6,
                    essential: false,
                });
                map.once('moveend', () => {
                    if (!mobile) openPopup();
                    startRotation();
                });
            };

            map.on('load', () => {
                // Atribución plegada (botón "i"): mantiene el crédito de OSM sin tapar el mapa.
                container.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
                setReady(true);
                if (visible) intro();
            });

            // Visibilidad real (para la entrada y para pausar la rotación fuera de pantalla).
            const vis = new IntersectionObserver(
                ([entry]) => {
                    visible = entry.isIntersecting;
                    if (!visible) {
                        cancelAnimationFrame(rotateRaf);
                        rotateRaf = 0;
                        return;
                    }
                    if (map.loaded() || map.isStyleLoaded()) intro();
                    if (rotating) rotateRaf = requestAnimationFrame(rotate);
                },
                { threshold: 0.45 },
            );
            vis.observe(container);
            cleanups.push(() => vis.disconnect());
        };

        // Carga diferida: solo cuando la sección se acerca a la pantalla.
        const near = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                near.disconnect();
                init().catch(() => {
                    /* sin red / sin WebGL: queda el fondo del contenedor */
                });
            },
            { rootMargin: '600px 0px' },
        );
        near.observe(container);

        return () => {
            cancelled = true;
            near.disconnect();
            cleanups.forEach((fn) => fn());
            cancelAnimationFrame(rotateRaf);
            mapRef.current?.remove();
            mapRef.current = null;
        };
    }, [locale, t]);

    return (
        <div className={`scry-map relative overflow-hidden rounded-3xl border border-[#a3e635]/15 bg-[#070807] ${className ?? ''}`}>
            {/* Contenedor del mapa (role/label para lectores de pantalla) */}
            {/* h-full (no absolute): el CSS de maplibre pone position:relative en .maplibregl-map. */}
            <div ref={containerRef} role="region" aria-label={t.label} className="h-full w-full" />

            {/* Placeholder mientras carga: cuadrícula tenue, mismo tamaño (sin CLS) */}
            <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-0' : 'opacity-100'}`}
                style={{
                    backgroundImage:
                        'linear-gradient(rgba(163,230,53,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(163,230,53,0.05) 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                }}
            >
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/30">{t.loading}</span>
            </div>

            {/* Degradado de bordes: funde el mapa con la sección */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] rounded-3xl"
                style={{
                    background:
                        'linear-gradient(to bottom, rgba(5,5,5,0.55), transparent 22%, transparent 78%, rgba(5,5,5,0.65)), radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(5,5,5,0.55) 100%)',
                    boxShadow: 'inset 0 0 0 1px rgba(163,230,53,0.06), inset 0 0 40px rgba(5,5,5,0.6)',
                }}
            />
        </div>
    );
}

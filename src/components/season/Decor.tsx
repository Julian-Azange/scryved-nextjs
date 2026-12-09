'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import type { LoaderMessage, Season } from '@/src/lib/season';
import Hat, { HAT_BAND_Y, HAT_RATIO } from './Hat';
import { ARMS, FlakeIcon, flakeSvg } from './icons';
import { DECOR_CSS } from './styles';
import { GingerVisits } from './Gingerbread';

/**
 * Decoración de temporada (solo con `decor`: 1 dic – 6 ene). Chunk diferido: llega cuando termina
 * la intro y el navegador está libre.
 *
 * No toca el código de los componentes del sitio (así no suma bytes al bundle inicial): los gorros, la
 * guirnalda y el saludo del footer se montan con portales sobre elementos que ya existen. Los selectores
 * están todos en TARGETS; si un componente cambia su marcado, se ajustan aquí (las pruebas de Playwright
 * de la ronda 10 comprueban que cada gorro aparece).
 */

export type DecorProps = { season: Season };

const PRIMARY = 'a[class~="bg-[#a3e635]"],button[class~="bg-[#a3e635]"]';

const TARGETS = {
    /** Foto de Julián en "Cotizar proyecto" (navbar y menú móvil). El anfitrión es el envoltorio Magnetic. */
    quotePhoto: 'a[href*="wa.me"] img[src*="julian.webp"]',
    /** Logo e ícono del navbar (el gorro va en el enlace: los logos tienen un filtro que lo pondría blanco). */
    logo: 'nav img[alt="Scryved Logo"]',
    icon: 'nav img[alt="Scryved Icon"]',
    /** Bloque legal del footer: el saludo va debajo del copyright. */
    footer: 'footer address',
};

type Box = { x: number; y: number; w: number; h: number };

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Versión del DOM: cambia cuando el sitio monta o desmonta nodos (no cuenta los de la temporada). */
function useDomVersion() {
    const [v, setV] = useState(0);
    useEffect(() => {
        let raf = 0;
        const mo = new MutationObserver((records) => {
            const ours = records.every((r) => (r.target as Element).closest?.('[data-ssn]'));
            if (ours || raf) return;
            raf = requestAnimationFrame(() => {
                raf = 0;
                setV((n) => n + 1);
            });
        });
        mo.observe(document.body, { childList: true, subtree: true });
        return () => {
            mo.disconnect();
            cancelAnimationFrame(raf);
        };
    }, []);
    return v;
}

function useElements(selector: string, version: number) {
    return useMemo(() => {
        void version; // se vuelve a buscar cuando cambia el DOM
        return Array.from(document.querySelectorAll(selector));
    }, [selector, version]);
}

/** Posiciona `children` sobre `target`, dentro de `host` (position: relative), y lo sigue al cambiar de tamaño. */
function Anchored({ host, target, place, children, className, style, off }: {
    host: Element;
    target: Element;
    place: (b: Box) => CSSProperties;
    children: ReactNode | ((b: Box) => ReactNode);
    className: string;
    style?: CSSProperties;
    /** En pausa (fuera de pantalla o todavía sin revelar). */
    off?: boolean;
}) {
    const [box, setBox] = useState<Box | null>(null);
    useLayoutEffect(() => {
        const measure = () => {
            const h = host.getBoundingClientRect();
            const t = target.getBoundingClientRect();
            if (!t.width || !t.height) return setBox(null);
            setBox({ x: t.left - h.left - host.clientLeft, y: t.top - h.top - host.clientTop, w: t.width, h: t.height });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(target);
        ro.observe(host);
        window.addEventListener('resize', measure);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [host, target]);
    if (!box) return null;
    return createPortal(
        <span data-ssn data-ssn-off={off ? '' : undefined} aria-hidden="true" className={className} style={{ ...style, ...place(box) }}>
            {typeof children === 'function' ? children(box) : children}
        </span>,
        host,
    );
}

/** Gorro con ancho `w`, centrado en `cx` y con la base del borde blanco en `baseY` (px del objetivo). */
function placeHat(b: Box, cx: number, baseY: number, w: number): CSSProperties {
    const h = w * HAT_RATIO;
    return { left: b.x + cx - w / 2, top: b.y + baseY - h * HAT_BAND_Y, width: w };
}

function Hats({ version }: { version: number }) {
    const photos = useElements(TARGETS.quotePhoto, version);
    const logos = useElements(TARGETS.logo, version);
    const icons = useElements(TARGETS.icon, version);

    return (
        <>
            {photos.map((img, i) => {
                const photo = img.parentElement; // círculo de la foto
                const host = img.closest('a')?.parentElement; // envoltorio Magnetic (sin overflow)
                if (!photo || !host) return null;
                return (
                    <Anchored key={`p${i}`} host={host} target={photo} className="ssn-hat" style={{ '--rot': '-12deg' } as CSSProperties} place={(b) => placeHat(b, b.w * 0.56, b.h * 0.26, b.w * 0.82)}>
                        <Hat />
                    </Anchored>
                );
            })}
            {logos.map((img, i) => {
                const host = img.closest('a');
                const box = img.parentElement;
                if (!host || !box) return null;
                // LOGO.png (3834 × 1149) con object-contain a la izquierda: la "S" ocupa el primer 21 % del ancho.
                return (
                    <Anchored key={`l${i}`} host={host} target={box} className="ssn-hat" style={{ '--rot': '-14deg' } as CSSProperties} place={(b) => placeHat(b, Math.min(b.w, b.h * 3.337) * 0.15, b.h * 0.2, b.h * 0.62)}>
                        <Hat />
                    </Anchored>
                );
            })}
            {icons.map((img, i) => {
                const host = img.closest('a');
                const box = img.parentElement;
                if (!host || !box) return null;
                // ICONO.png (927 × 1312) con object-contain a la izquierda.
                return (
                    <Anchored key={`i${i}`} host={host} target={box} className="ssn-hat" style={{ '--rot': '-12deg' } as CSSProperties} place={(b) => placeHat(b, b.h * 0.7066 * 0.6, b.h * 0.17, b.h * 0.64)}>
                        <Hat />
                    </Anchored>
                );
            })}
        </>
    );
}

/** Guirnalda mínima alrededor de "Cotizar proyecto": puntos lima y blancos que titilan. */
function Garland({ anchor }: { anchor: Element }) {
    const host = anchor.parentElement;
    const [off, setOff] = useState(false);
    const PAD = 5;
    useEffect(() => {
        const io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting));
        io.observe(anchor);
        return () => io.disconnect();
    }, [anchor]);
    if (!host) return null;
    return (
        <Anchored
            host={host}
            target={anchor}
            className="ssn-garland"
            off={off}
            place={(b) => ({ left: b.x - PAD, top: b.y - PAD, width: b.w + PAD * 2, height: b.h + PAD * 2 })}
        >
            {(b) => <GarlandDots w={b.w} h={b.h} pad={PAD} />}
        </Anchored>
    );
}

function GarlandDots({ w, h, pad }: { w: number; h: number; pad: number }) {
    const r = h / 2 + 3; // 3 px por fuera del borde
    const straight = Math.max(0, w - h);
    const perimeter = 2 * straight + 2 * Math.PI * r;
    const n = Math.max(8, Math.round(perimeter / 13));
    const cx1 = pad + h / 2; // centro del semicírculo izquierdo
    const cx2 = cx1 + straight;
    const cy = pad + h / 2;
    const arc = Math.PI * r;
    const dots = Array.from({ length: n }, (_, i) => {
        let s = (i / n) * perimeter;
        let x: number, y: number;
        if (s < straight) {
            x = cx1 + s;
            y = cy - r;
        } else if ((s -= straight) < arc) {
            const a = -Math.PI / 2 + s / r;
            x = cx2 + r * Math.cos(a);
            y = cy + r * Math.sin(a);
        } else if ((s -= arc) < straight) {
            x = cx2 - s;
            y = cy + r;
        } else {
            s -= straight;
            const a = Math.PI / 2 + s / r;
            x = cx1 + r * Math.cos(a);
            y = cy + r * Math.sin(a);
        }
        return { x, y, lime: i % 3 !== 1 };
    });
    return (
        <svg width={w + pad * 2} height={h + pad * 2} style={{ display: 'block', overflow: 'visible' }}>
            {dots.map((d, i) => (
                <circle
                    key={i}
                    cx={d.x.toFixed(1)}
                    cy={d.y.toFixed(1)}
                    r={d.lime ? 1.3 : 1.1}
                    fill={d.lime ? '#a3e635' : '#ffffff'}
                    style={{ '--tw': `${(1.8 + ((i * 7) % 5) * 0.3).toFixed(1)}s`, animationDelay: `-${((i * 0.37) % 2.4).toFixed(2)}s` } as CSSProperties}
                />
            ))}
        </svg>
    );
}

function Garlands({ version }: { version: number }) {
    const photos = useElements(TARGETS.quotePhoto, version);
    return (
        <>
            {photos.map((img, i) => {
                const a = img.closest('a');
                return a ? <Garland key={i} anchor={a} /> : null;
            })}
        </>
    );
}

/* ---------- Nieve (CSS) ---------- */

const SNOW_KEY = 'scryved:snow';

const FLAKE_SVG = flakeSvg(0, 1.4);

function readSnowPref() {
    try {
        return localStorage.getItem(SNOW_KEY) !== 'off';
    } catch {
        return true;
    }
}
function saveSnowPref(on: boolean) {
    try {
        if (on) localStorage.removeItem(SNOW_KEY);
        else localStorage.setItem(SNOW_KEY, 'off');
    } catch {
        /* sin storage: solo dura esta visita */
    }
}

const between = (a: number, b: number) => a + Math.random() * (b - a);

type Depth = 'far' | 'mid' | 'near';

/**
 * Ráfagas suaves cada 6–11 s, en tres capas de profundidad:
 * - lejanos: puntos y copos pequeños, opacidad 0,2–0,3, un leve desenfoque y caída lenta;
 * - medios: copos de tamaño medio, opacidad 0,4–0,5;
 * - cercanos: copos grandes y nítidos, opacidad 0,6–0,75, caen más rápido y giran despacio. Solo por
 *   el margen lateral del contenido, para no quedar nunca encima de texto o botones.
 * Escritorio: 16–34 px y 5–7 copos por ráfaga. Móvil: 12–24 px y 3–4.
 * Cada copo es un nodo con animaciones CSS (caída, vaivén y giro) que corren en el compositor; al
 * terminar se borra. Entre ráfagas no hay trabajo en el hilo principal. Se pausa con la pestaña oculta.
 */
function Snow() {
    const layer = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = layer.current;
        if (!el) return;
        const mobile = window.innerWidth < 768;
        let timer = 0;
        const SIZE: Record<Depth, [number, number]> = mobile
            ? { far: [12, 14], mid: [15, 19], near: [19, 24] }
            : { far: [16, 19], mid: [20, 26], near: [28, 34] };
        const spawn = (depth: Depth) => {
            const flake = document.createElement('span');
            flake.className = `ssn-flake ssn-${depth}`;
            const [s1, s2] = SIZE[depth];
            const size = between(s1, s2);
            const [o1, o2] = depth === 'far' ? [0.2, 0.3] : depth === 'mid' ? [0.4, 0.5] : [0.6, 0.75];
            const [d1, d2] = depth === 'far' ? [13, 17] : depth === 'mid' ? [10, 13] : [7, 9];
            if (depth === 'near') {
                // Dentro del margen lateral del contenido (px-6 / md:px-12 / lg:px-16 / xl:px-20); en
                // pantallas angostas asoman medio cortados por el borde, como si pasaran junto a la cámara.
                const vw = window.innerWidth;
                const gutter = vw < 768 ? 22 : vw < 1024 ? 46 : vw < 1280 ? 62 : 78;
                const x = between(-0.45 * size, Math.max(-0.45 * size, gutter - size - 8));
                flake.style.left = Math.random() < 0.5 ? `${x.toFixed(1)}px` : `calc(100% - ${(x + size).toFixed(1)}px)`;
            } else {
                flake.style.left = `${between(2, 98).toFixed(2)}%`;
            }
            flake.style.opacity = between(o1, o2).toFixed(2);
            flake.style.setProperty('--d', `${between(d1, d2).toFixed(2)}s`);
            flake.style.setProperty('--sw', `${between(2.6, 4.2).toFixed(2)}s`);
            flake.style.setProperty('--sx', `${(depth === 'near' ? between(3, 7) : between(10, mobile ? 24 : 36)).toFixed(1)}px`);
            flake.style.animationDelay = `${between(0, 2).toFixed(2)}s`;
            const sway = document.createElement('span');
            if (depth === 'far' && Math.random() < 0.5) {
                // Los puntitos de antes quedan solo en la capa lejana.
                const dot = document.createElement('i');
                const s = between(mobile ? 4 : 5, mobile ? 6 : 8).toFixed(1);
                dot.style.width = dot.style.height = `${s}px`;
                sway.appendChild(dot);
            } else {
                sway.innerHTML = flakeSvg(Math.floor(Math.random() * ARMS.length));
                const svg = sway.firstElementChild as SVGElement;
                svg.style.width = svg.style.height = `${size.toFixed(1)}px`;
                if (depth === 'near') {
                    svg.classList.add('ssn-spin');
                    svg.style.setProperty('--spin', `${between(12, 18).toFixed(1)}s`);
                    if (Math.random() < 0.5) svg.style.animationDirection = 'reverse';
                }
            }
            flake.appendChild(sway);
            flake.addEventListener('animationend', (e) => e.target === flake && flake.remove());
            el.appendChild(flake);
        };
        const burst = () => {
            if (mobile) {
                if (Math.random() < 0.45) spawn('near');
                spawn('mid');
                spawn('far');
                if (Math.random() < 0.6) spawn('far');
            } else {
                if (Math.random() < 0.65) spawn('near');
                spawn('mid');
                spawn('mid');
                for (let i = 0, n = 2 + Math.round(Math.random() * 2); i < n; i++) spawn('far');
            }
            schedule();
        };
        const schedule = (ms = between(6000, 11000)) => {
            window.clearTimeout(timer);
            timer = window.setTimeout(burst, ms);
        };
        const onVisibility = () => {
            if (document.hidden) window.clearTimeout(timer);
            else schedule();
        };
        schedule(1200);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener('visibilitychange', onVisibility);
            el.replaceChildren();
        };
    }, []);
    return <div ref={layer} data-ssn data-season-snow className="ssn-layer ssn-snow" aria-hidden="true" />;
}

function SnowToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
    const t = useTranslations('Season');
    return (
        <button type="button" data-ssn className="ssn-toggle" aria-pressed={on} aria-label={t(on ? 'snow_off' : 'snow_on')} title={t('snow_label')} onClick={() => onChange(!on)}>
            <span>
                <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                    {[0, 60, 120].map((r) => (
                        <path key={r} d="M0 -10V10M-2.6 -7.4L0 -5L2.6 -7.4M-2.6 7.4L0 5L2.6 7.4" transform={r ? `rotate(${r})` : undefined} />
                    ))}
                    <path className="ssn-strike" d="M-10 10L10 -10" strokeWidth={1.8} />
                </svg>
            </span>
        </button>
    );
}

/* ---------- Destellos: cursor y botones principales ---------- */

/**
 * Capa fija por encima del navbar (z 60) y debajo de los modales. Solo con puntero fino y sin
 * reduced motion. El cursor suelta de vez en cuando un copito o un punto de luz (máximo 6 a la vez);
 * al entrar a un botón principal salta un copo desde su esquina con tres puntos.
 */
function Sparkles() {
    const layer = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const el = layer.current;
        if (!el || !finePointer()) return;
        let alive = 0;
        const pop = (x: number, y: number, o: { size: number; dx: number; dy: number; life: number; flake: boolean; spin?: number; color?: string }) => {
            if (alive >= 10 || document.hidden) return;
            const p = document.createElement('span');
            p.className = o.flake ? 'ssn-pop' : 'ssn-dust';
            if (o.flake) {
                p.innerHTML = FLAKE_SVG;
                p.style.width = p.style.height = `${o.size}px`;
                p.style.margin = `${-o.size / 2}px 0 0 ${-o.size / 2}px`;
                if (o.color) p.style.color = o.color;
            }
            p.style.setProperty('--x', `${x.toFixed(1)}px`);
            p.style.setProperty('--y', `${y.toFixed(1)}px`);
            p.style.setProperty('--dx', `${o.dx.toFixed(1)}px`);
            p.style.setProperty('--dy', `${o.dy.toFixed(1)}px`);
            p.style.setProperty('--life', `${o.life}s`);
            if (o.spin !== undefined) p.style.setProperty('--spin', `${o.spin}deg`);
            alive++;
            p.addEventListener('animationend', () => {
                alive--;
                p.remove();
            });
            el.appendChild(p);
        };

        let lastT = 0;
        let lastX = 0;
        let lastY = 0;
        const onMove = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            const now = e.timeStamp;
            if (now - lastT < 120 || Math.hypot(e.clientX - lastX, e.clientY - lastY) < 48) return;
            lastT = now;
            lastX = e.clientX;
            lastY = e.clientY;
            if (Math.random() > 0.45) return;
            const flake = Math.random() < 0.45;
            pop(e.clientX + between(-6, 6), e.clientY + between(4, 10), { size: between(7, 10), dx: between(-10, 10), dy: between(16, 30), life: 0.9, flake, spin: between(-90, 90) });
        };

        const onOver = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            const btn = (e.target as Element).closest?.(PRIMARY);
            if (!btn || (e.relatedTarget instanceof Node && btn.contains(e.relatedTarget))) return;
            const r = btn.getBoundingClientRect();
            const x = r.right - Math.min(18, r.height / 2);
            const y = r.top + 2;
            pop(x, y, { size: 14, dx: 8, dy: -14, life: 0.85, flake: true, spin: 90, color: '#ffffff' });
            for (let i = 0; i < 3; i++) pop(x + between(-10, 10), y + between(-2, 8), { size: 4, dx: between(-14, 14), dy: between(-18, -6), life: 0.7, flake: false });
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerover', onOver, { passive: true });
        return () => {
            window.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerover', onOver);
            el.replaceChildren();
        };
    }, []);
    return <div ref={layer} data-ssn className="ssn-layer ssn-fx" aria-hidden="true" />;
}

/* ---------- Footer ---------- */

function FooterGreeting({ message, version }: { message: LoaderMessage; version: number }) {
    const t = useTranslations('Season.footer');
    const [address] = useElements(TARGETS.footer, version);
    const host = address?.parentElement;
    if (!host) return null;
    return createPortal(
        <p data-ssn data-season-footer className="ssn-foot">
            <FlakeIcon />
            {t(message.kind, { year: message.year })}
        </p>,
        host,
    );
}

export default function Decor({ season }: DecorProps) {
    const version = useDomVersion();
    const [motion] = useState(() => !reducedMotion());
    const [snowOn, setSnowOn] = useState(readSnowPref);

    return (
        <>
            <style href="ssn-decor" precedence="default">
                {DECOR_CSS}
            </style>
            <Hats version={version} />
            <Garlands version={version} />
            {season.loaderMessage && <FooterGreeting message={season.loaderMessage} version={version} />}
            {motion && (
                <>
                    {snowOn && <Snow />}
                    {snowOn && <GingerVisits />}
                    <SnowToggle
                        on={snowOn}
                        onChange={(on) => {
                            setSnowOn(on);
                            saveSnowPref(on);
                        }}
                    />
                    <Sparkles />
                </>
            )}
        </>
    );
}

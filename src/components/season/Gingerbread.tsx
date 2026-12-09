'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { useTranslations } from 'next-intl';

/**
 * Galleta de jengibre propia (SVG, lienzo 80 × 100, de pie y mirando al frente).
 * - Masa café cálida con borde un poco más oscuro, glaseado blanco en ondas en muñecas, tobillos y
 *   pecho, botones rojo, lima y blanco, ojitos con brillo, mejillas y sonrisa de glaseado.
 * - El brazo derecho (`.ssn-arm`) gira sobre el hombro para saludar.
 *
 * GingerVisits: se asoma de vez en cuando desde un borde libre (abajo a la izquierda o un lado),
 * saluda y se esconde (3,6 s). LoaderGinger: una sola asomada en el loader de Navidad.
 */

const DOUGH = '#b9733f';
const EDGE = '#8d5126';
const ICING = '#fbf6ee';
const H_DESK = 90;
const H_MOBILE = 56;
const RATIO = 0.8; // ancho / alto

function GingerSvg() {
    const limb = (x1: number, y1: number, x2: number, y2: number) => (
        <>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={EDGE} strokeWidth="15.5" strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={DOUGH} strokeWidth="13.5" strokeLinecap="round" />
        </>
    );
    const wavy = (d: string) => <path d={d} fill="none" stroke={ICING} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />;
    return (
        <svg viewBox="0 0 80 100" aria-hidden="true" focusable="false">
            <g className="ssn-gbody">
                {/* Brazo izquierdo y piernas */}
                {limb(29, 43, 11, 55)}
                {limb(34, 66, 27, 91)}
                {limb(46, 66, 53, 91)}
                {/* Cuerpo y cabeza */}
                <rect x="24.2" y="32.2" width="31.6" height="38.6" rx="13" fill={EDGE} />
                <rect x="25.2" y="33.2" width="29.6" height="36.6" rx="12" fill={DOUGH} />
                <circle cx="40" cy="20" r="17.6" fill={EDGE} />
                <circle cx="40" cy="20" r="16.6" fill={DOUGH} />
                {/* Brazo que saluda */}
                <g className="ssn-arm">
                    {limb(51, 43, 69, 29)}
                    {wavy('M63.6 27.4l1.6 3.2 1.9-2.6 1.6 3.2 1.9-2.6')}
                </g>
                {/* Glaseado en ondas */}
                {wavy('M9.6 50.6l1.6 3.4 1.9-2.7 1.6 3.4 1.9-2.7')}
                {wavy('M22.6 85.6l2.2 1.9 1.6-2.4 2.2 1.9 1.6-2.4')}
                {wavy('M49.4 85.2l1.6 2.4 2.2-1.9 1.6 2.4 2.2-1.9')}
                {wavy('M31 36.4q2.25 2.6 4.5 0t4.5 0 4.5 0 4.5 0')}
                {/* Cara */}
                <circle cx="34" cy="18" r="2.3" fill="#3a1f10" />
                <circle cx="46" cy="18" r="2.3" fill="#3a1f10" />
                <circle cx="34.8" cy="17.2" r="0.75" fill="#fff" />
                <circle cx="46.8" cy="17.2" r="0.75" fill="#fff" />
                <circle cx="30.6" cy="23.6" r="2.5" fill="#e8806f" opacity="0.6" />
                <circle cx="49.4" cy="23.6" r="2.5" fill="#e8806f" opacity="0.6" />
                <path d="M34.6 24.6q5.4 5.2 10.8 0" fill="none" stroke={ICING} strokeWidth="1.9" strokeLinecap="round" />
                {/* Botones */}
                <circle cx="40" cy="44" r="2.7" fill="#d9443b" />
                <circle cx="40" cy="52.5" r="2.7" fill="#a3e635" />
                <circle cx="40" cy="61" r="2.7" fill="#fff" />
                <circle cx="39.2" cy="43.2" r="0.8" fill="#fff" opacity="0.6" />
                <circle cx="39.2" cy="51.7" r="0.8" fill="#fff" opacity="0.6" />
            </g>
        </svg>
    );
}

type Edge = 'bottom' | 'left' | 'right';
type Visit = { id: number; edge: Edge; x: number; y: number; h: number; bubble: boolean };
type Box = { left: number; top: number; right: number; bottom: number };

/** Transformación del envoltorio: la galleta "se apoya" en el borde con los pies hacia afuera. */
function wrapStyle(v: Visit): CSSProperties {
    const w = v.h * RATIO;
    const base: CSSProperties = { position: 'fixed', width: w, height: v.h, transformOrigin: '0 0' };
    if (v.edge === 'bottom') return { ...base, left: v.x, top: `calc(100% - ${v.h}px)` };
    if (v.edge === 'left') return { ...base, left: 0, top: v.y, transform: `translateX(${v.h}px) rotate(90deg)` };
    return { ...base, left: '100%', top: v.y, transform: `translate(-${v.h}px, ${w}px) rotate(-90deg)` };
}

/** Zona que ocupa en pantalla mientras está asomada (para no tapar nada). */
function visibleBox(v: Visit, vw: number, vh: number): Box {
    const w = v.h * RATIO;
    const out = v.h * 0.8;
    if (v.edge === 'bottom') return { left: v.x, top: vh - out, right: v.x + w, bottom: vh };
    if (v.edge === 'left') return { left: 0, top: v.y, right: out, bottom: v.y + w };
    return { left: vw - out, top: v.y, right: vw, bottom: v.y + w };
}

const INTERACTIVE = 'a,button,input,select,textarea,label,nav,[role="dialog"],[role="button"]';

const hit = (r: DOMRect | Box, b: Box, pad: number) => r.right > b.left - pad && r.left < b.right + pad && r.bottom > b.top - pad && r.top < b.bottom + pad;

/**
 * ¿Hay algo en esa zona que no deba taparse?
 * - Cualquier línea de texto, aunque ahora esté transparente (carruseles y entradas que aparecen
 *   mientras la galleta está asomada): se miden los rectángulos reales de cada línea.
 * - Cualquier cosa interactiva: enlaces, botones, campos, el menú, diálogos.
 * - Paneles fijos (aviso de cookies, botón de la nieve): rejilla de puntos sobre la zona.
 * Solo corre una vez por visita (cada minuto o más), así que recorrer el texto es barato.
 */
function blockedArea(b: Box) {
    const pad = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const parent = n.parentElement;
        if (!parent || !n.textContent!.trim() || !hit(parent.getBoundingClientRect(), b, pad) || parent.closest('[data-ssn]')) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width > 1 && hit(r, b, pad)) return true;
    }
    for (const el of document.querySelectorAll(INTERACTIVE)) {
        if (el.closest('[data-ssn]') && !el.classList.contains('ssn-toggle')) continue;
        const r = el.getBoundingClientRect();
        if (r.width && r.height && hit(r, b, pad)) return true;
    }
    for (let i = 0; i <= 3; i++) {
        for (let j = 0; j <= 3; j++) {
            const x = Math.min(vw - 1, Math.max(0, b.left - pad + ((b.right - b.left + pad * 2) * i) / 3));
            const y = Math.min(vh - 1, Math.max(0, b.top - pad + ((b.bottom - b.top + pad * 2) * j) / 3));
            for (const el of document.elementsFromPoint(x, y)) {
                if (el === document.body || el === document.documentElement || el.closest('[data-ssn]')) continue;
                if (getComputedStyle(el).position === 'fixed') {
                    const r = el.getBoundingClientRect();
                    if (r.width < vw * 0.95 || r.height < vh * 0.95) return true;
                }
            }
        }
    }
    return false;
}

const BUBBLE_W = 200;
const BUBBLE_H = 40;

/** Zona del globito "¡Felices fiestas!" según el borde (igual que en <Bubble>). */
function bubbleBox(v: Visit, vw: number, vh: number): Box {
    const box = visibleBox(v, vw, vh);
    if (v.edge === 'bottom') {
        const left = box.left + (box.right - box.left) * 0.55;
        return { left, top: box.top - 10 - BUBBLE_H, right: left + BUBBLE_W, bottom: box.top - 10 };
    }
    if (v.edge === 'left') return { left: box.right + 8, top: box.top + 4, right: box.right + 8 + BUBBLE_W, bottom: box.top + 4 + BUBBLE_H };
    return { left: box.left - 8 - BUBBLE_W, top: box.top + 4, right: box.left - 8, bottom: box.top + 4 + BUBBLE_H };
}

/** No asomarse con el menú móvil, un modal o el loader abiertos. */
function busy() {
    return !!document.querySelector('main[inert], [role="dialog"][aria-modal="true"]') || !window.__scryvedIntroDone;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Busca un borde libre (abajo a la izquierda o un lado), probando varias alturas por borde. */
function pickVisit(id: number): Visit | null {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const h = vw < 768 ? H_MOBILE : H_DESK;
    const edges = (['bottom', 'left', 'right'] as Edge[]).sort(() => Math.random() - 0.5);
    for (const edge of edges) {
        for (let k = 0; k < 6; k++) {
            const v: Visit = { id, edge, h, x: 14 + rand(0, Math.min(vw * 0.22, 220)), y: vh * rand(0.3, 0.72), bubble: false };
            if (blockedArea(visibleBox(v, vw, vh))) continue;
            const bb = bubbleBox(v, vw, vh);
            const fits = bb.left >= 8 && bb.right <= vw - 8 && bb.top >= 8;
            return { ...v, bubble: fits && !blockedArea(bb) };
        }
    }
    return null;
}

declare global {
    interface Window {
        /** Solo para pruebas: adelanta las visitas de la galleta (1 s y luego cada 5 s). */
        __ssnGingerFast?: boolean;
    }
}

function Bubble({ v }: { v: Visit }) {
    const t = useTranslations('Season');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bb = bubbleBox(v, vw, vh);
    const style: CSSProperties =
        v.edge === 'right' ? { right: vw - bb.right, top: bb.top } : v.edge === 'bottom' ? { left: bb.left, top: bb.bottom, '--bt': 'translateY(-100%)' } as CSSProperties : { left: bb.left, top: bb.top };
    return (
        <span className={`ssn-bubble ssn-bubble--${v.edge}`} style={style} data-ssn>
            {t('ginger_hello')}
        </span>
    );
}

/**
 * Una visita: asomarse, saludar 3 veces y esconderse. Tocarla o pasar el cursor: saltito y saludo.
 * Mientras está asomada revisa su zona cada 0,4 s: si algo aparece debajo (un carrusel que avanza,
 * el usuario que se desplaza, un aviso que se abre), se esconde enseguida.
 */
function GingerPeek({ v, onDone }: { v: Visit; onDone: () => void }) {
    const [hop, setHop] = useState(0);
    const [away, setAway] = useState(false);
    const again = () => setHop((n) => n + 1);
    useEffect(() => {
        if (away) return;
        const id = window.setInterval(() => {
            if (document.hidden) return;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            if (busy() || blockedArea(visibleBox(v, vw, vh)) || (v.bubble && blockedArea(bubbleBox(v, vw, vh)))) setAway(true);
        }, 400);
        return () => window.clearInterval(id);
    }, [v, away]);
    return (
        <>
            <span className="ssn-gw" style={wrapStyle(v)} data-ssn data-season-ginger={v.edge} data-away={away || undefined} aria-hidden="true">
                <span
                    className={away ? 'ssn-gp ssn-gp--away' : 'ssn-gp'}
                    onAnimationEnd={(e) => {
                        if ((e.animationName === 'ssn-peek' || e.animationName === 'ssn-away') && e.target === e.currentTarget) onDone();
                    }}
                >
                    <span key={hop} className={hop ? 'ssn-gi ssn-ghop' : 'ssn-gi'} onPointerEnter={again} onPointerDown={again}>
                        <GingerSvg />
                    </span>
                </span>
            </span>
            {v.bubble && !away && <Bubble v={v} />}
        </>
    );
}

export function GingerVisits() {
    const [visit, setVisit] = useState<Visit | null>(null);
    useEffect(() => {
        const fast = window.__ssnGingerFast === true;
        let count = 0;
        let timer = 0;
        const schedule = (ms: number) => {
            window.clearTimeout(timer);
            timer = window.setTimeout(tryShow, ms);
        };
        const tryShow = () => {
            if (count >= 5) return;
            const v = document.hidden || busy() ? null : pickVisit(count + 1);
            if (!v) return schedule(fast ? 1500 : 2500); // borde ocupado o página ocupada: reintenta en un momento
            count++;
            setVisit({ ...v, bubble: v.bubble && (fast || Math.random() < 0.5) });
            schedule(fast ? 5000 : rand(30000, 50000));
        };
        schedule(fast ? 1000 : rand(6000, 10000));
        return () => window.clearTimeout(timer);
    }, []);
    if (!visit) return null;
    return <GingerPeek key={visit.id} v={visit} onDone={() => setVisit(null)} />;
}

/** Loader de Navidad: se asoma una vez por el borde izquierdo, saluda y se va antes de la cortina. */
export function LoaderGinger({ mobile }: { mobile: boolean }) {
    const h = mobile ? 50 : 72;
    return (
        <span className="ssn-lginger" style={{ width: h * RATIO, height: h, transform: `translateX(${h}px) rotate(90deg)` }} aria-hidden="true">
            <span className="ssn-gp ssn-gp--loader" style={{ animationDelay: 'calc(0.75s - var(--lag))' }}>
                <span className="ssn-gi" style={{ '--wd': 'calc(1.15s - var(--lag))' } as CSSProperties}>
                    <GingerSvg />
                </span>
            </span>
        </span>
    );
}

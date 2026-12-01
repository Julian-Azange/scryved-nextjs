'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Bricolage_Grotesque } from 'next/font/google';
import { motion, useDragControls, useReducedMotion, type PanInfo } from 'framer-motion';
import { ChefHat, QrCode, Wallet, X, MessageCircle, ArrowUpRight } from 'lucide-react';
import { whatsappLink } from '@/src/lib/site';
import { antojoUrl } from '@/src/data/promos';
import { getLenis } from '@/src/components/motion/lenis';
import AnimScope from '@/src/components/motion/AnimScope';

/**
 * Modal promocional de Antojo (chunk propio: lo importa PromoLoader en tiempo libre).
 * - Escritorio (≥ 768 px): diálogo modal centrado (máx. 760 px, 2 columnas), fondo con blur, foco atrapado,
 *   Esc y clic fuera cierran, el foco vuelve a donde estaba; el scroll suave se pausa mientras está abierto.
 * - Móvil: bottom sheet (máx. 45 % del alto) NO modal: no bloquea el scroll; se cierra deslizando hacia abajo,
 *   con Esc, con el botón o tocando fuera.
 * - Identidad de Antojo (naranja sobre oscuro) con un detalle verde de Scryved.
 * - Reduced motion: fundido simple.
 */

export type PromoCloseReason = 'close' | 'cta' | 'whatsapp';
export type AntojoPromoProps = { onClose: (reason: PromoCloseReason) => void };

// Solo para este modal: se carga con el chunk (no afecta al resto del sitio).
const bricolage = Bricolage_Grotesque({ weight: '800', subsets: ['latin'], display: 'swap', preload: false });

const C = { orange: '#E9783F', orangeLight: '#FB8B5B', peach: '#FFB894', bg: '#0B0908', text: '#F5EDE3' };

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void };
const track = (event: string, params?: Record<string, string>) => {
    try {
        (window as GtagWindow).gtag?.('event', event, params);
    } catch {
        /* sin analítica */
    }
};

function AntojoLogo({ size = 34 }: { size?: number }) {
    // id único del mask para no chocar con otros SVG de la página
    const id = `mordida-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
    return (
        <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden="true">
            <defs>
                <mask id={id}>
                    <rect width="34" height="34" fill="#fff" />
                    <circle cx="31" cy="5" r="7" fill="#000" />
                    <circle cx="25" cy="2" r="4" fill="#000" />
                </mask>
            </defs>
            <circle cx="17" cy="17" r="15" fill="#E9783F" mask={`url(#${id})`} />
            <circle cx="17" cy="17" r="9" fill="none" stroke="#FFB894" strokeOpacity=".5" strokeWidth="1.5" mask={`url(#${id})`} />
        </svg>
    );
}

function Wordmark({ className }: { className?: string }) {
    return (
        <span className={`${bricolage.className} ${className ?? ''}`} style={{ color: C.text, fontWeight: 800, letterSpacing: '-0.02em' }}>
            antojo<span style={{ color: C.orangeLight }}>.</span>
        </span>
    );
}

/** Celular en HTML/CSS con una carta ficticia y el bucle "Agregar" → "Pedido enviado a cocina ✓". */
function PhoneMock({ t }: { t: ReturnType<typeof useTranslations> }) {
    const items = t.raw('mock_items') as { name: string; price: string }[];
    return (
        <AnimScope className="ap-mock relative" role="img" aria-label={t('mock_label')}>
            <div className="ap-phone">
                <div className="ap-notch" />
                <div className="ap-screen">
                    <div className="ap-head">
                        <AntojoLogo size={16} />
                        <Wordmark className="text-[13px] leading-none" />
                        <span className="ap-table">{t('mock_table')}</span>
                    </div>
                    <p className="ap-title">{t('mock_title')}</p>
                    {items.map((it, i) => (
                        <div key={it.name} className="ap-item">
                            <span className="ap-thumb" style={{ background: i === 0 ? C.orange : i === 1 ? '#6b8f3a' : '#b7793f' }} />
                            <span className="ap-info">
                                <span className="ap-name">{it.name}</span>
                                <span className="ap-price">{it.price}</span>
                            </span>
                            <span className={`ap-add${i === 0 ? ' ap-add--target' : ''}`}>{t('mock_add')}</span>
                        </div>
                    ))}
                    <div className="ap-toast">{t('mock_sent')}</div>
                    <span className="ap-finger" />
                </div>
            </div>
        </AnimScope>
    );
}

// Estilos del mockup y de la entrada: viajan con este chunk (no tocan el CSS global del sitio).
const STYLES = `
.ap-phone{width:180px;height:360px;border-radius:30px;background:#16110e;border:2px solid #2a1f19;box-shadow:0 30px 60px -20px rgba(233,120,63,.35),inset 0 0 0 4px #0b0908;position:relative;overflow:hidden}
.ap-notch{position:absolute;top:8px;left:50%;width:56px;height:14px;margin-left:-28px;border-radius:10px;background:#0b0908;z-index:2}
.ap-screen{position:absolute;inset:6px;border-radius:24px;background:#0f0b09;padding:30px 10px 10px;font-family:inherit}
.ap-head{display:flex;align-items:center;gap:5px;margin-bottom:10px}
.ap-table{margin-left:auto;font-size:8px;color:#FFB894;border:1px solid rgba(255,184,148,.35);border-radius:999px;padding:2px 6px}
.ap-title{font-size:11px;font-weight:700;color:#F5EDE3;margin:0 0 8px}
.ap-item{display:flex;align-items:center;gap:7px;padding:7px;border-radius:12px;background:rgba(245,237,227,.04);margin-bottom:6px}
.ap-thumb{width:24px;height:24px;border-radius:8px;flex-shrink:0;opacity:.9}
.ap-info{display:flex;flex-direction:column;min-width:0;flex:1}
.ap-name{font-size:8px;line-height:1.2;color:#F5EDE3;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ap-price{font-size:8px;color:#FFB894}
.ap-add{font-size:7.5px;font-weight:700;color:#0B0908;background:#E9783F;border-radius:999px;padding:4px 7px}
.ap-toast{position:absolute;left:10px;right:10px;bottom:14px;font-size:8.5px;font-weight:700;color:#0B0908;background:#FFB894;border-radius:12px;padding:8px;text-align:center;opacity:0;transform:translateY(10px)}
.ap-finger{position:absolute;width:22px;height:22px;border-radius:50%;background:rgba(255,184,148,.55);border:2px solid rgba(255,255,255,.7);left:120px;top:250px;opacity:0}
.ap-mock[data-inview="true"] .ap-finger{animation:ap-finger 4.8s cubic-bezier(.16,1,.3,1) infinite}
.ap-mock[data-inview="true"] .ap-add--target{animation:ap-press 4.8s ease infinite}
.ap-mock[data-inview="true"] .ap-toast{animation:ap-toast 4.8s cubic-bezier(.16,1,.3,1) infinite}
@keyframes ap-finger{0%{opacity:0;transform:translate(0,0)}12%{opacity:1}34%{transform:translate(18px,-170px)}40%{transform:translate(18px,-170px) scale(.8)}46%{transform:translate(18px,-170px) scale(1)}62%{opacity:1}72%,100%{opacity:0;transform:translate(18px,-170px)}}
@keyframes ap-press{0%,36%{background:#E9783F}40%,48%{background:#FB8B5B;transform:scale(.92)}54%,100%{background:#E9783F;transform:none}}
@keyframes ap-toast{0%,42%{opacity:0;transform:translateY(10px)}50%,86%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(10px)}}
[data-anim-scope][data-visible="false"] .ap-finger,[data-anim-scope][data-visible="false"] .ap-add--target,[data-anim-scope][data-visible="false"] .ap-toast{animation-play-state:paused}
@media (prefers-reduced-motion: reduce){.ap-finger,.ap-add--target{animation:none!important;opacity:0}.ap-toast{animation:none!important;opacity:1;transform:none}}
`;

export default function AntojoPromo({ onClose }: AntojoPromoProps) {
    const t = useTranslations('Promo.antojo');
    const reduce = useReducedMotion() ?? false;
    const [desktop] = useState(() => window.matchMedia('(min-width: 768px)').matches);
    const dialogRef = useRef<HTMLDivElement>(null);
    const returnFocus = useRef<HTMLElement | null>(null);
    const titleId = useId();
    const descId = useId();
    const closed = useRef(false);
    const dragControls = useDragControls();

    const close = useCallback(
        (reason: PromoCloseReason = 'close') => {
            if (closed.current) return;
            closed.current = true;
            if (reason === 'close') track('promo_antojo_cerrado');
            onClose(reason);
        },
        [onClose],
    );

    // Montaje: foco al diálogo, evento "mostrado", scroll suave en pausa (solo escritorio) y foco de vuelta al cerrar
    useEffect(() => {
        returnFocus.current = document.activeElement as HTMLElement | null;
        dialogRef.current?.focus({ preventScroll: true });
        track('promo_antojo_mostrado');
        const lenis = getLenis();
        const prevOverflow = document.documentElement.style.overflow;
        if (desktop) {
            lenis?.stop();
            document.documentElement.style.overflow = 'hidden';
        }
        return () => {
            if (desktop) {
                lenis?.start();
                document.documentElement.style.overflow = prevOverflow;
            }
            const back = returnFocus.current;
            if (back && document.contains(back)) back.focus({ preventScroll: true });
        };
    }, [desktop]);

    // Teclado: Esc cierra; Tab queda atrapado en el diálogo (solo escritorio, que es modal)
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                close();
                return;
            }
            if (e.key !== 'Tab' || !desktop || !dialogRef.current) return;
            const f = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
            if (!f.length) return;
            const first = f[0];
            const last = f[f.length - 1];
            const active = document.activeElement;
            if (e.shiftKey && (active === first || active === dialogRef.current)) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && active === last) {
                e.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [close, desktop]);

    // Móvil: tocar fuera de la tarjeta la cierra (click, no pointerdown: hacer scroll no la cierra)
    useEffect(() => {
        if (desktop) return;
        const onClick = (e: MouseEvent) => {
            if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) close();
        };
        const id = window.setTimeout(() => document.addEventListener('click', onClick), 0);
        return () => {
            window.clearTimeout(id);
            document.removeEventListener('click', onClick);
        };
    }, [close, desktop]);

    const onDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.y > 80 || info.velocity.y > 500) close();
    };

    const enter = reduce
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.25 } }
        : desktop
          ? { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, transition: { type: 'spring' as const, stiffness: 260, damping: 26 } }
          : { initial: { y: '100%' }, animate: { y: 0 }, transition: { type: 'spring' as const, stiffness: 280, damping: 32 } };

    const points = t.raw('points') as string[];
    const icons = [QrCode, ChefHat, Wallet];
    const waHref = whatsappLink(t('whatsapp_msg'));

    return (
        <>
            <style dangerouslySetInnerHTML={{ __html: STYLES }} />

            {/* Fondo (solo escritorio): blur suave; clic cierra */}
            {desktop && (
                <motion.div
                    aria-hidden="true"
                    className="fixed inset-0 z-[95] backdrop-blur-[6px]"
                    style={{ background: 'rgba(11,9,8,0.6)' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => close()}
                />
            )}

            <div className={desktop ? 'fixed inset-0 z-[96] flex items-center justify-center p-6 pointer-events-none' : 'fixed inset-x-0 bottom-0 z-[96] pointer-events-none'}>
                <motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal={desktop ? true : undefined}
                    aria-labelledby={titleId}
                    aria-describedby={descId}
                    tabIndex={-1}
                    {...enter}
                    drag={!desktop && !reduce ? 'y' : false}
                    // Se arrastra desde el asa (no compite con el scroll interno de la tarjeta)
                    dragControls={dragControls}
                    dragListener={false}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0, bottom: 0.7 }}
                    dragSnapToOrigin
                    onDragEnd={!desktop ? onDragEnd : undefined}
                    className={
                        desktop
                            ? 'pointer-events-auto relative grid w-full max-w-[760px] grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] overflow-hidden rounded-[1.75rem] outline-none'
                            : 'pointer-events-auto relative max-h-[45vh] w-full overflow-y-auto overscroll-contain rounded-t-[1.5rem] outline-none'
                    }
                    style={{
                        background: `radial-gradient(120% 80% at 0% 0%, rgba(233,120,63,0.22), transparent 55%), ${C.bg}`,
                        color: C.text,
                        boxShadow: '0 40px 90px -30px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,184,148,0.14)',
                    }}
                >
                    {/* Detalle verde de Scryved: línea de luz superior */}
                    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(90deg, transparent, #a3e635 30%, #FB8B5B 70%, transparent)' }} />

                    {/* Asa del bottom sheet */}
                    {!desktop && (
                        <div
                            aria-hidden="true"
                            onPointerDown={(e) => !reduce && dragControls.start(e)}
                            className="sticky top-0 z-10 flex h-7 w-full cursor-grab touch-none items-center justify-center"
                            style={{ background: C.bg }}
                        >
                            <span className="block h-1.5 w-10 rounded-full" style={{ background: 'rgba(245,237,227,0.3)' }} />
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => close()}
                        aria-label={t('close')}
                        className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{ background: 'rgba(245,237,227,0.08)', color: C.text, outlineColor: C.orangeLight }}
                    >
                        <X aria-hidden="true" className="h-5 w-5" />
                    </button>

                    {desktop ? (
                        <div className="relative flex items-center justify-center p-8" style={{ background: 'radial-gradient(circle at 50% 60%, rgba(233,120,63,0.25), transparent 65%)' }}>
                            <PhoneMock t={t} />
                        </div>
                    ) : null}

                    <div className={desktop ? 'relative flex flex-col p-8 pr-10' : 'relative flex gap-4 px-5 pb-5 pt-3'}>
                        {!desktop && (
                            // Móvil: mockup reducido al lado (escalado, caja reservada)
                            <div className="relative h-[180px] w-[90px] shrink-0 overflow-hidden" aria-hidden="true">
                                <div className="absolute left-0 top-0 origin-top-left scale-50">
                                    <PhoneMock t={t} />
                                </div>
                            </div>
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: C.peach }}>
                                <span className="h-1.5 w-1.5 rounded-full" style={{ background: '#a3e635' }} />
                                {t('tag')}
                            </p>
                            <div className="mb-2 flex items-center gap-2">
                                <AntojoLogo size={desktop ? 34 : 26} />
                                <Wordmark className={desktop ? 'text-3xl leading-none' : 'text-2xl leading-none'} />
                            </div>
                            <h2 id={titleId} className={`${bricolage.className} pr-10 font-extrabold leading-tight`} style={{ fontSize: desktop ? 26 : 20 }}>
                                {t('title')}
                            </h2>
                            <p id={descId} className="mt-2 text-[13px] leading-relaxed md:text-sm" style={{ color: 'rgba(245,237,227,0.78)' }}>
                                {t('text')}
                            </p>
                            <ul className="mt-4 space-y-2">
                                {points.map((p, i) => {
                                    const Icon = icons[i] ?? QrCode;
                                    return (
                                        <li key={p} className="flex items-start gap-2.5 text-[13px] leading-snug">
                                            <span className="mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-lg" style={{ background: 'rgba(233,120,63,0.16)', color: C.orangeLight }}>
                                                <Icon aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                                            </span>
                                            {p}
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="mt-4 rounded-xl px-3 py-2 text-[12px] font-bold" style={{ background: 'rgba(255,184,148,0.1)', color: C.peach, boxShadow: 'inset 0 0 0 1px rgba(255,184,148,0.22)' }}>
                                {t('offer')}
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                <a
                                    href={antojoUrl('modal')}
                                    target="_blank"
                                    rel="noopener"
                                    onClick={() => {
                                        track('promo_antojo_click_conocer');
                                        close('cta');
                                    }}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                    style={{ background: C.orange, color: C.bg, outlineColor: C.peach }}
                                >
                                    {t('cta')}
                                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                                    <span className="sr-only">{t('new_tab')}</span>
                                </a>
                                <a
                                    href={waHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => {
                                        track('promo_antojo_click_whatsapp');
                                        close('whatsapp');
                                    }}
                                    className="inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                    style={{ color: C.text, boxShadow: 'inset 0 0 0 1px rgba(245,237,227,0.25)', outlineColor: C.peach }}
                                >
                                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                                    {t('whatsapp')}
                                    <span className="sr-only">{t('new_tab')}</span>
                                </a>
                            </div>
                            <button
                                type="button"
                                onClick={() => close()}
                                className="mt-3 min-h-11 text-[13px] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                                style={{ color: 'rgba(245,237,227,0.7)', outlineColor: C.peach }}
                            >
                                {t('later')}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </>
    );
}

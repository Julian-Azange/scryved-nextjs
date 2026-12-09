'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import type { LoaderMessage } from '@/src/lib/season';
import { FlakeIcon, StarIcon } from './icons';
import ChristmasLights, { MiniLights } from './ChristmasLights';

/**
 * Saludo de temporada dentro del Preloader, sin tocar su código ni su duración.
 *
 * Se monta (portal) en el escenario oscuro del Preloader (`.scry-preloader > div:last-child`), así que
 * sale con la misma cortina. Aparece hacia 1,4 s, mientras "SCRYVED" se descifra, y la intro sigue
 * durando lo mismo (~3,2 s + 0,8 s de cortina). Los tiempos se cuentan desde el arranque del Preloader
 * (`t0`): si el chunk llega tarde, los retrasos negativos lo ponen al día sin desfasarse.
 *
 * En todas las fechas: extensiones de luces navideñas arriba y a los lados (ChristmasLights).
 * Estilos: 'holidays' sobrio (texto y dos líneas lima); 'christmas' con destello y copos que caen;
 * 'nye' con destellos de pólvora lima y blancos; 'newyear' con el año que sube desde una máscara.
 * Reduced motion: texto quieto desde el principio, sin copos ni destellos.
 */

export function preloaderStage(): HTMLElement | null {
    if (window.__scryvedIntroDone) return null;
    const pre = document.querySelector<HTMLElement>('.scry-preloader');
    if (!pre || getComputedStyle(pre).display === 'none') return null;
    return pre.lastElementChild as HTMLElement | null;
}

type Vars = CSSProperties & Record<`--${string}`, string>;

/** Retraso relativo al arranque del Preloader. */
const at = (s: number): CSSProperties => ({ animationDelay: `calc(${s}s - var(--lag))` });

/** Pseudoaleatorio estable (misma lluvia en cada visita). */
const rand = (i: number, salt: number) => {
    const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
};

function Snowfall({ count }: { count: number }) {
    return (
        <div className="ssn-sky" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => {
                const star = i % 4 === 1;
                const size = star ? 13 + rand(i, 1) * 5 : 5 + rand(i, 2) * 4;
                const style: Vars = {
                    left: `${(4 + (i / count) * 92 + rand(i, 3) * 6).toFixed(2)}%`,
                    opacity: (0.3 + rand(i, 4) * 0.4).toFixed(2),
                    '--d': `${(3.4 + rand(i, 5) * 1.6).toFixed(2)}s`,
                    '--sw': `${(1.6 + rand(i, 6)).toFixed(2)}s`,
                    '--sx': `${(6 + rand(i, 7) * 14).toFixed(1)}px`,
                    ...at(0.15 + rand(i, 8) * 1.3),
                };
                return (
                    <span key={i} className="ssn-flake" style={style}>
                        {star ? <FlakeIcon className="ssn-f" strokeWidth={1.4} style={{ width: size, height: size }} /> : <i style={{ width: size, height: size }} />}
                    </span>
                );
            })}
        </div>
    );
}

const BURSTS = [
    { x: 22, y: 22, t: 0.85 },
    { x: 78, y: 17, t: 1.3 },
    { x: 50, y: 10, t: 1.8 },
];

function Fireworks({ mobile }: { mobile: boolean }) {
    const rays = mobile ? 10 : 12;
    return (
        <div className="ssn-sky" aria-hidden="true">
            {BURSTS.map((b, bi) => (
                <span key={bi} className="ssn-burst" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
                    <span className="ssn-core" style={at(b.t)} />
                    {Array.from({ length: rays }, (_, i) => {
                        const r = (mobile ? 40 : 62) + rand(i + bi * 20, 9) * (mobile ? 16 : 26);
                        const style: Vars = {
                            background: i % 2 ? '#ffffff' : '#a3e635',
                            '--a': `${(360 / rays) * i + bi * 9}deg`,
                            '--r': `${r.toFixed(1)}px`,
                            ...at(b.t + 0.04),
                        };
                        return <span key={i} className="ssn-ray" style={style} />;
                    })}
                </span>
            ))}
        </div>
    );
}

function Year({ text, from }: { text: string; from: number }) {
    return (
        <span className="ssn-year">
            {text.split('').map((d, i) => (
                <span key={i} className="ssn-mask">
                    <span className="ssn-digit" style={at(from + i * 0.09)}>
                        {d}
                    </span>
                </span>
            ))}
        </span>
    );
}

export default function LoaderGreeting({ stage, message, t0 }: { stage: HTMLElement; message: LoaderMessage; t0: number }) {
    const t = useTranslations('Season.loader');
    const [lag] = useState(() => ((performance.now() - t0) / 1000).toFixed(3));
    const [mobile] = useState(() => window.innerWidth < 768);
    const { kind, year } = message;

    let body: ReactNode;
    if (kind === 'newyear') {
        body = (
            <>
                <p className="ssn-greet-t" style={at(1.35)}>
                    {t.rich('newyear', { year, y: (chunks) => <Year text={String(chunks)} from={1.65} /> })}
                </p>
            </>
        );
    } else if (kind === 'nye') {
        body = (
            <>
                <p className="ssn-greet-t" style={at(1.3)}>
                    {t('nye')}
                </p>
                <p className="ssn-greet-s" style={at(1.6)}>
                    {t('nye_sub', { year })}
                </p>
            </>
        );
    } else if (kind === 'christmas') {
        body = (
            <span className="ssn-greet-row">
                <p className="ssn-greet-t" style={at(1.4)}>
                    {t('christmas')}
                </p>
                <StarIcon className="ssn-star" />
            </span>
        );
    } else {
        body = (
            <span className="ssn-greet-row">
                <span className="ssn-line" style={at(1.55)} />
                <p className="ssn-greet-t" style={at(1.45)}>
                    {t('holidays')}
                </p>
                <span className="ssn-line" style={at(1.55)} />
            </span>
        );
    }

    return createPortal(
        <div className="ssn-stage" style={{ '--lag': `${lag}s` } as Vars} data-season-greeting={kind}>
            <ChristmasLights stage={stage} />
            {kind === 'christmas' && <Snowfall count={mobile ? 9 : 16} />}
            {kind === 'nye' && <Fireworks mobile={mobile} />}
            <div className="ssn-greet">
                {body}
                <MiniLights count={mobile ? 9 : 11} from={1.6} />
            </div>
        </div>,
        stage,
    );
}

'use client';

import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { EASE_OUT } from '@/src/components/motion/constants';
import { useMotionProfile } from '@/src/components/motion/useMotionProfile';
import { HERO_SCENE_MS, heroClock, useHeroClock } from '../heroClock';
import { SCENE_EASE_VARS } from '../usePlayback';
import { rootClass } from '../pieces';
import { SCENES } from './scenes';
import { HERO_SCENES_CSS, HERO_SCENES_STYLE_ID, heroScenes as s } from './heroScenes.css';
import { SEQ_CSS, SEQ_STYLE_ID } from '../sequence.css';

/** En móvil cada escena dura más: menos cambios y menos trabajo para CPUs modestas. */
const MOBILE_SCENE_MS = 4500;
/** Transición entre escenas: la misma dirección vertical que el slider de frases. */
const SWAP = { duration: 0.6, ease: EASE_OUT };

/**
 * Carrusel de escenas del Hero. Lo marca el reloj único (heroClock), el mismo del slider de
 * frases. Pausa al pasar el cursor, con foco en los indicadores, fuera de pantalla y con la
 * pestaña oculta. Con reduced motion no rota solo: muestra el fotograma fijo de la escena y los
 * indicadores cambian de escena a mano.
 */
export default function HeroScenes() {
    const t = useTranslations('Hero');
    const labels = t.raw('scenes') as string[];
    const { tick, gen, running, duration } = useHeroClock();
    const { mobile, reduce } = useMotionProfile();
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref);
    const index = ((tick % SCENES.length) + SCENES.length) % SCENES.length;
    const Scene = SCENES[index];

    // La escena que monta arranca desde cero junto con su frase.
    useEffect(() => {
        heroClock.restart();
        return () => {
            heroClock.setHold('offscreen', false);
            heroClock.setHold('hover', false);
            heroClock.setHold('focus', false);
            heroClock.setDuration(HERO_SCENE_MS);
        };
    }, []);
    useEffect(() => heroClock.setHold('offscreen', !inView), [inView]);
    useEffect(() => heroClock.setDuration(mobile ? MOBILE_SCENE_MS : HERO_SCENE_MS), [mobile]);

    const hover = (on: boolean) => (e: PointerEvent) => {
        if (e.pointerType === 'mouse') heroClock.setHold('hover', on);
    };

    const enter = reduce ? { opacity: 0 } : { opacity: 0, y: '24%' };
    const exit = reduce ? { opacity: 0 } : { opacity: 0, y: '-24%' };

    return (
        <div
            ref={ref}
            className={`${rootClass} absolute inset-0 flex flex-col`}
            data-running={running}
            style={{ ...SCENE_EASE_VARS, '--scene-t': `${duration}ms` } as CSSProperties}
            onPointerEnter={hover(true)}
            onPointerLeave={hover(false)}
        >
            {/* CSS de las escenas: viaja en este chunk diferido (no bloquea el primer render) */}
            <style href={SEQ_STYLE_ID} precedence="tech">
                {SEQ_CSS}
            </style>
            <style href={HERO_SCENES_STYLE_ID} precedence="tech">
                {HERO_SCENES_CSS}
            </style>
            {/* Visor: el marco recorta (máscara); la escena entra desde abajo y sale hacia arriba */}
            <div aria-hidden="true" className="relative aspect-[2/1] w-full overflow-hidden rounded-2xl">
                <AnimatePresence initial={false}>
                    <motion.div key={`${index}-${gen}`} className="absolute inset-0" initial={enter} animate={{ opacity: 1, y: 0 }} exit={exit} transition={SWAP}>
                        <Scene compact={mobile} />
                    </motion.div>
                </AnimatePresence>
                <div className="pointer-events-none absolute left-3 top-2.5 h-4 overflow-hidden md:left-3.5 md:top-3">
                    <AnimatePresence initial={false} mode="popLayout">
                        <motion.p
                            key={index}
                            initial={enter}
                            animate={{ opacity: 1, y: 0 }}
                            exit={exit}
                            transition={SWAP}
                            className="whitespace-nowrap font-mono text-[9px] uppercase leading-4 tracking-[0.2em] text-[#a3e635]/80 md:text-[10px]"
                        >
                            {String(index + 1).padStart(2, '0')} / {labels[index]}
                        </motion.p>
                    </AnimatePresence>
                </div>
            </div>

            {/* Indicadores: barra de progreso por escena; clic salta a esa escena */}
            <div
                role="group"
                aria-label={t('scenes_label')}
                className="mt-1 flex h-7 items-center justify-end"
                onFocus={() => heroClock.setHold('focus', true)}
                onBlur={() => heroClock.setHold('focus', false)}
            >
                {labels.map((label, i) => (
                    <button
                        key={label}
                        type="button"
                        aria-label={t('scene_go', { n: i + 1, label })}
                        aria-current={i === index ? 'true' : undefined}
                        onClick={() => heroClock.goTo(i)}
                        className="group flex h-7 w-5 items-center justify-center rounded-sm focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#a3e635] md:w-6"
                    >
                        <span className={`relative block h-[2px] w-3 overflow-hidden rounded-full transition-colors md:w-4 ${i === index ? 'bg-white/15' : 'bg-white/20 group-hover:bg-white/45'}`}>
                            {i === index && <span key={`${tick}-${gen}`} className={`${s.progressBar} absolute inset-0 rounded-full bg-[#a3e635]`} style={{ transformOrigin: 'left center' }} />}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}

'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { whenIntroDone } from '@/src/components/motion/intro';
import SceneFrame from '../SceneFrame';

/** Escena: solo en el cliente y en un chunk aparte (no entra en el JS inicial de /about). */
const IntentScene = dynamic(() => import('./IntentScene'), { ssr: false });

/** Margen tras la intro para no competir con la entrada CSS del titular. */
const AFTER_INTRO_MS = 600;

/**
 * Espacio reservado de la escena del hero de /about: el servidor pinta el marco vacío con su
 * tamaño final (sin CLS) y la escena se carga cuando termina la intro. El LCP sigue siendo el
 * texto del hero.
 */
export default function IntentSceneSlot({ className = '' }: { className?: string }) {
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let timer = 0;
        const off = whenIntroDone(() => {
            timer = window.setTimeout(() => setReady(true), AFTER_INTRO_MS);
        });
        return () => {
            off();
            window.clearTimeout(timer);
        };
    }, []);

    return (
        <SceneFrame className={`aspect-[4/3] w-full [contain:paint] [transform:translateZ(0)] ${className}`} glow="62% 40%" glowOpacity={0.1} grid={20}>
            {ready && <IntentScene className="absolute inset-0" />}
        </SceneFrame>
    );
}

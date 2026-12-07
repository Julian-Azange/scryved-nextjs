'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { whenIntroDone } from '@/src/components/motion/intro';
import SceneFrame from '../SceneFrame';

/** Escenas: solo en el cliente y en un chunk aparte (no entran en el JS inicial del Hero). */
const HeroScenes = dynamic(() => import('./HeroScenes'), { ssr: false });

/** Margen tras la intro para no competir con la entrada CSS del Hero (≈ 1,3 s). */
const AFTER_INTRO_MS = 900;

/**
 * Espacio reservado de las escenas del Hero. El servidor pinta el marco vacío con su tamaño
 * final (sin CLS) y las escenas se cargan cuando termina la intro: el titular sigue siendo el LCP.
 */
export default function HeroScenesSlot({ className = '' }: { className?: string }) {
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
        <div className={`relative ${className}`}>
            <SceneFrame className="aspect-[2/1] w-full [contain:paint] [transform:translateZ(0)]" glow="50% 55%" glowOpacity={0.1} grid={16} />
            {/* Fila de indicadores (reservada) */}
            <div className="mt-1 h-7" />
            {ready && <HeroScenes />}
        </div>
    );
}

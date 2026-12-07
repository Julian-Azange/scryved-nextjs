'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { whenIntroDone } from '@/src/components/motion/intro';

/** Ilustraciones: solo en el cliente, en un chunk aparte, después de la intro. */
const OnlineBoard = dynamic(() => import('./arts').then((m) => m.OnlineBoard), { ssr: false });
const CountriesGlobe = dynamic(() => import('./arts').then((m) => m.CountriesGlobe), { ssr: false });
const TeamNetwork = dynamic(() => import('./arts').then((m) => m.TeamNetwork), { ssr: false });
const FullCycleRing = dynamic(() => import('./arts').then((m) => m.FullCycleRing), { ssr: false });

type StatArtProps =
    | { kind: 'online'; count: number; highlight: number | null; enabled: boolean; className: string }
    | { kind: 'countries'; enabled: boolean; className: string }
    | { kind: 'team'; count: number; enabled: boolean; className: string }
    | { kind: 'cycle'; enabled: boolean; className: string };

/**
 * Caja de tamaño fijo (la pinta el servidor: sin CLS) donde se monta la ilustración de una
 * cifra de Stats cuando termina la intro. `enabled` = la cifra terminó de contar.
 */
export default function StatArt(props: StatArtProps) {
    const [ready, setReady] = useState(false);
    useEffect(() => whenIntroDone(() => setReady(true)), []);

    return (
        <div aria-hidden="true" className={`relative shrink-0 ${props.className}`}>
            {ready && props.kind === 'online' && <OnlineBoard className="absolute inset-0" enabled={props.enabled} count={props.count} highlight={props.highlight} />}
            {ready && props.kind === 'countries' && <CountriesGlobe className="absolute inset-0" enabled={props.enabled} />}
            {ready && props.kind === 'team' && <TeamNetwork className="absolute inset-0" enabled={props.enabled} count={props.count} />}
            {ready && props.kind === 'cycle' && <FullCycleRing className="absolute inset-0" enabled={props.enabled} />}
        </div>
    );
}

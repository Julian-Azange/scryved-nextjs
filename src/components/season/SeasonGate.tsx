'use client';

import { useEffect, useState, type ComponentType } from 'react';
import { inSeasonWindow, seasonNow } from '@/src/lib/seasonWindow';
import type { SeasonRootProps } from './SeasonRoot';

/**
 * Lo único de la temporada que va en el bundle inicial. Después de montar (la fecha nunca se fija
 * en el build ni en una caché) mira si estamos entre el 1 de diciembre y el 10 de enero en Bogotá;
 * solo entonces descarga SeasonRoot, que decide con getSeason() qué mostrar. Fuera de esa ventana
 * no descarga nada. Pinta null en el servidor y en la hidratación: sin desajustes.
 */
export default function SeasonGate() {
    const [root, setRoot] = useState<{ Root: ComponentType<SeasonRootProps>; props: SeasonRootProps } | null>(null);

    useEffect(() => {
        const now = seasonNow();
        if (!now || !inSeasonWindow(now)) return;
        // El Preloader arranca su reloj en el mismo ciclo de efectos: el saludo se sincroniza con él.
        const t0 = performance.now();
        let alive = true;
        import('./SeasonRoot').then((m) => alive && setRoot({ Root: m.default, props: { now, t0 } }));
        return () => {
            alive = false;
        };
    }, []);

    return root ? <root.Root {...root.props} /> : null;
}

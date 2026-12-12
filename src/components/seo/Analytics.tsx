'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { CONSENT_CHANGED_EVENT, clearAnalyticsCookies, getConsent } from '@/src/lib/cookie-consent';

// ID de medición: solo desde la variable de entorno (se fija al compilar). Sin ID no se carga nada.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';

/**
 * Google Analytics, solo con permiso (src/lib/cookie-consent.ts):
 * - sin decisión o con rechazo no se pide ningún script y se borran las cookies _ga que hubiera de antes;
 * - al aceptar se carga sin recargar la página;
 * - al retirar el permiso se apaga la medición (`ga-disable-<id>`, de Google) y se borran sus cookies.
 */
export default function Analytics() {
    const [granted, setGranted] = useState(false);

    useEffect(() => {
        if (!GA_ID) return;
        const sync = () => {
            const ok = getConsent() === 'granted';
            (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = !ok;
            if (!ok) clearAnalyticsCookies();
            setGranted(ok);
        };
        sync();
        window.addEventListener(CONSENT_CHANGED_EVENT, sync);
        window.addEventListener('storage', sync); // decisión tomada en otra pestaña
        return () => {
            window.removeEventListener(CONSENT_CHANGED_EVENT, sync);
            window.removeEventListener('storage', sync);
        };
    }, []);

    if (!GA_ID || !granted) return null;

    return (
        <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
                {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){window.dataLayer.push(arguments);}
                    gtag('js', new Date());

                    gtag('config', '${GA_ID}', {
                        page_path: window.location.pathname,
                    });
                `}
            </Script>
        </>
    );
}

'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { COOKIES_ACCEPTED_EVENT, cookiesAccepted } from '@/src/lib/cookie-consent';

export default function Analytics() {
    // Reemplaza esto con tu verdadero ID de seguimiento (ej: G-XXXXXXXXXX)
    const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || '';
    // Google Analytics espera a que la persona acepte el aviso de cookies (Ley 1581 de 2012).
    const [consentido, setConsentido] = useState(false);

    useEffect(() => {
        const revisar = () => setConsentido(cookiesAccepted());
        revisar();
        window.addEventListener(COOKIES_ACCEPTED_EVENT, revisar);
        return () => window.removeEventListener(COOKIES_ACCEPTED_EVENT, revisar);
    }, []);

    if (!GA_TRACKING_ID || !consentido) {
        return null; // Sin ID o sin aceptación no cargamos nada
    }

    return (
        <>
            <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
                strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
                {`
                    window.dataLayer = window.dataLayer || [];
                    function gtag(){window.dataLayer.push(arguments);}
                    gtag('js', new Date());

                    gtag('config', '${GA_TRACKING_ID}', {
                        page_path: window.location.pathname,
                    });
                `}
            </Script>
        </>
    );
}

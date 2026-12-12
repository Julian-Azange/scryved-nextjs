'use client';

import type { ReactNode } from 'react';
import { openConsent } from '@/src/lib/cookie-consent';

/** Reabre el aviso de cookies para aceptar o retirar el permiso (footer y política de privacidad). */
export default function CookieSettingsButton({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <button type="button" onClick={openConsent} className={className}>
            {children}
        </button>
    );
}

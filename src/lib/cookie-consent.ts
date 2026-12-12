/**
 * Decisión sobre las cookies de analítica (Google Analytics): clave en localStorage y eventos para avisar
 * en la misma pestaña. Sin decisión = sin permiso.
 * La clave anterior (`scryved_cookies_accepted`) no se reutiliza: aquel aviso no nombraba a Google ni
 * dejaba rechazar, así que se vuelve a preguntar una vez.
 */
export type CookieConsent = 'granted' | 'denied';

const KEY = 'scryved:cookie-consent';
const OLD_KEY = 'scryved_cookies_accepted';
export const CONSENT_CHANGED_EVENT = 'scryved:cookie-consent-changed';
export const OPEN_CONSENT_EVENT = 'scryved:cookie-consent-open';

// Respaldo si el navegador bloquea localStorage: la decisión vale hasta cerrar o recargar la página.
let memory: CookieConsent | null = null;

export function getConsent(): CookieConsent | null {
    try {
        const value = localStorage.getItem(KEY);
        return value === 'granted' || value === 'denied' ? value : null;
    } catch {
        return memory;
    }
}

export function setConsent(value: CookieConsent) {
    memory = value;
    try {
        localStorage.setItem(KEY, value);
        localStorage.removeItem(OLD_KEY);
    } catch {
        /* sin storage: queda en memoria */
    }
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
}

/** Vuelve a mostrar el aviso para cambiar la decisión (footer y política de privacidad). */
export function openConsent() {
    window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/** Borra las cookies de Google Analytics (_ga, _ga_<id>) en el dominio actual y sus superiores. */
export function clearAnalyticsCookies() {
    const names = document.cookie
        .split(';')
        .map((c) => c.split('=')[0].trim())
        .filter((name) => name === '_ga' || name.startsWith('_ga_'));
    if (!names.length) return;
    const parts = location.hostname.split('.');
    const domains = ['', ...parts.map((_, i) => `; domain=.${parts.slice(i).join('.')}`)];
    for (const name of names) {
        for (const domain of domains) document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
}

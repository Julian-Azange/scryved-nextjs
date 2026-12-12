/** Aceptación del aviso de cookies: clave en localStorage y evento para avisar en la misma pestaña. */
export const COOKIES_ACCEPTED_KEY = 'scryved_cookies_accepted';
export const COOKIES_ACCEPTED_EVENT = 'scryved:cookies-accepted';

export function cookiesAccepted() {
    try {
        return localStorage.getItem(COOKIES_ACCEPTED_KEY) === 'true';
    } catch {
        return false;
    }
}

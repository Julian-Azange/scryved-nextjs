/**
 * Datos de contacto y legales de Scryved.
 * Fuente única: cualquier componente, schema o enlace de WhatsApp debe leer de aquí.
 */
export const SITE = {
    name: 'Scryved',
    url: 'https://scryved.com',
    email: 'scryved@gmail.com',
    phoneDisplay: '+57 314 302 5929',
    phoneE164: '+573143025929',
    whatsappNumber: '573143025929',
    city: 'Pitalito',
    region: 'Huila',
    country: 'CO',
    // Titular: Scryved es la marca personal de Julián Palomares (persona natural). No se publica NIT.
    legal: {
        owner: 'Julián Palomares',
        address: 'Carrera 8 Este # 14-34, Barrio Calderón Heredia, Pitalito, Huila, Colombia',
        streetAddress: 'Carrera 8 Este # 14-34, Barrio Calderón Heredia',
    },
    social: {
        instagram: 'https://www.instagram.com/scryved',
        facebook: 'https://www.facebook.com/scryved',
        tiktok: 'https://www.tiktok.com/@scryved',
    },
} as const;

/** Enlace de WhatsApp con mensaje opcional ya escrito. */
export function whatsappLink(message?: string) {
    const base = `https://wa.me/${SITE.whatsappNumber}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

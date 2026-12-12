'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/src/i18n/routing';
import { OPEN_CONSENT_EVENT, getConsent, setConsent, type CookieConsent } from '@/src/lib/cookie-consent';

/**
 * Aviso de cookies: Google Analytics solo se carga si la persona acepta (seo/Analytics.tsx).
 * Cerrar con la X no decide nada: no se carga y se vuelve a preguntar en la próxima visita.
 * Se reabre desde el footer o la política de privacidad para cambiar la decisión.
 */
export default function CookieBanner() {
    const [isVisible, setIsVisible] = useState(false);
    const t = useTranslations('CookieBanner');

    useEffect(() => {
        const open = () => setIsVisible(true);
        window.addEventListener(OPEN_CONSENT_EVENT, open);
        // Un pequeño retraso para que no aparezca de golpe al cargar la página
        const timer = getConsent() ? undefined : setTimeout(open, 2000);
        return () => {
            window.removeEventListener(OPEN_CONSENT_EVENT, open);
            clearTimeout(timer);
        };
    }, []);

    const decide = (value: CookieConsent) => {
        setConsent(value);
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    role="region"
                    aria-labelledby="cookie-banner-title"
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    className="fixed bottom-4 left-4 right-4 md:left-auto md:right-8 md:bottom-8 z-[100] md:max-w-sm"
                >
                    <div className="bg-[#0a0a0a]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-5 md:p-6 shadow-[0_0_40px_rgba(163,230,53,0.1)] relative overflow-hidden">

                        {/* Pequeño brillo decorativo */}
                        <div className="absolute -top-10 -right-10 w-24 h-24 bg-[#a3e635]/20 rounded-full blur-2xl" />

                        <div className="flex items-start gap-4 relative z-10">
                            <div className="bg-[#a3e635]/10 p-2.5 rounded-full border border-[#a3e635]/20 flex-shrink-0 mt-1">
                                <Cookie className="w-5 h-5 text-[#a3e635]" />
                            </div>

                            <div className="flex-1">
                                <h3 id="cookie-banner-title" className="text-white font-bold text-sm md:text-base mb-1">
                                    {t('title')}
                                </h3>
                                <p className="text-white/60 text-xs md:text-sm leading-relaxed mb-4">
                                    {t('description')}{' '}
                                    <Link href="/privacy" className="text-lime-gradient text-[#a3e635] hover:underline underline-offset-2">
                                        {t('privacy_link')}
                                    </Link>.
                                </p>

                                <div className="flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => decide('denied')}
                                        className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-2 px-4 rounded-xl text-xs md:text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95"
                                    >
                                        {t('reject')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => decide('granted')}
                                        className="flex-1 bg-[#a3e635] hover:bg-[#b4f041] text-[#050505] font-bold py-2 px-4 rounded-xl text-xs md:text-sm transition-all duration-300 hover:scale-[1.02] active:scale-95"
                                    >
                                        {t('accept')}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => setIsVisible(false)}
                                aria-label={t('close')}
                                className="absolute -top-2 -right-2 p-1.5 text-white/40 hover:text-white/80 hover:bg-white/5 rounded-full transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

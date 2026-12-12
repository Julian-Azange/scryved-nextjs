import { SITE } from '@/src/lib/site';
import CookieSettingsButton from '@/src/components/legal/CookieSettingsButton';

type LegalSection = { title: string; content: string; list?: string[]; cookie_settings?: string };

// Datos del titular desde src/lib/site.ts (fuente única), insertados en los textos legales.
const fill = (text: string) =>
    text
        .replaceAll('{owner}', SITE.legal.owner)
        .replaceAll('{address}', SITE.legal.address)
        .replaceAll('{email}', SITE.email)
        .replaceAll('{phone}', SITE.phoneDisplay);

/** Secciones de Términos / Privacidad (messages → Terms.sections / Privacy.sections). */
export default function LegalSections({ sections }: { sections: LegalSection[] }) {
    return (
        <>
            {sections.map((section) => (
                <section key={section.title}>
                    <h2 className="text-2xl font-bold text-white mb-4">{fill(section.title)}</h2>
                    <p>{fill(section.content)}</p>
                    {section.list && (
                        <ul className="list-disc pl-6 mt-4 space-y-2">
                            {section.list.map((item) => (
                                <li key={item}>{fill(item)}</li>
                            ))}
                        </ul>
                    )}
                    {section.cookie_settings && (
                        <CookieSettingsButton className="mt-6 rounded-xl border border-[#a3e635]/20 bg-[#a3e635]/10 px-4 py-2 text-sm font-bold text-[#a3e635] transition-colors hover:border-[#a3e635]/60">
                            {section.cookie_settings}
                        </CookieSettingsButton>
                    )}
                </section>
            ))}
        </>
    );
}

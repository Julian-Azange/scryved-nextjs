import { Metadata } from 'next';
import { Wrench, ShieldCheck, Laptop, ArrowRight, Check } from 'lucide-react';
import { whatsappLink } from '@/src/lib/site';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const baseUrl = 'https://scryved.com';
    const localePath = locale === 'es' ? '' : `/${locale}`;
    const canonicalUrl = `${baseUrl}${localePath}/servicios/mantenimiento-equipos`;

    return {
        title: locale === 'es' ? 'Formateo y Mantenimiento de Computadores en Pitalito | Scryved' : 'PC Maintenance & Tech Support in Pitalito | Scryved',
        description: locale === 'es' ? 'Mantenimiento de computadores en Pitalito por $80.000: limpieza física, cambio de pasta térmica y limpieza general. También formateo y redes.' : 'Specialized tech support in Pitalito: PC formatting, network installation and PC cleaning.',
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            url: canonicalUrl,
        },
    };
}

export default async function MantenimientoPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const isEs = locale === 'es';

    return (
        <main className="min-h-screen pt-28 pb-20 px-6 md:px-12 lg:px-20 mx-auto max-w-[1920px] text-white" style={{ background: '#050505' }}>
            <div className="flex items-center gap-4 mb-8">
                <div className="h-px flex-1 max-w-16" style={{ background: 'rgba(163,230,53,0.3)' }} />
                <span className="text-lime-gradient text-[11px] font-mono tracking-[0.2em] uppercase" style={{ color: '#a3e635' }}>
                    {isEs ? 'Soporte Técnico Especializado' : 'Specialized Tech Support'}
                </span>
                <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tighter uppercase mb-6 leading-none">
                {isEs ? 'Formateo & Soporte' : 'IT Support'} <br />
                <span className="text-lime-gradient" style={{ color: '#a3e635' }}>{isEs ? 'en Pitalito' : 'in Pitalito'}</span>
            </h1>

            <p className="text-lg md:text-xl max-w-3xl mb-16" style={{ color: 'rgba(255,255,255,0.6)' }}>
                {isEs 
                    ? '¿Tu computador está lento o necesita mantenimiento? Ofrecemos formateo profesional, respaldo de información, mantenimiento preventivo y correctivo, y venta de licencias originales en Pitalito.'
                    : 'Is your computer slow? We offer professional formatting, data backup, preventive and corrective maintenance in Pitalito.'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    {
                        icon: <Laptop className="w-8 h-8" style={{ color: '#a3e635' }} />,
                        title: isEs ? 'Formateo y Limpieza' : 'Formatting & Cleaning',
                        desc: isEs ? 'Instalación de Windows, Office, limpieza de virus y optimización del rendimiento para computadores portátiles y de escritorio.' : 'Windows installation, virus cleaning and performance optimization.'
                    },
                    {
                        icon: <Wrench className="w-8 h-8" style={{ color: '#a3e635' }} />,
                        title: isEs ? 'Mantenimiento Preventivo' : 'Preventive Maintenance',
                        desc: isEs ? 'Limpieza física interna y externa, cambio de pasta térmica y limpieza general para que tu equipo trabaje más fresco.' : 'Hardware cleaning, thermal paste replacement and diagnostics.'
                    },
                    {
                        icon: <ShieldCheck className="w-8 h-8" style={{ color: '#a3e635' }} />,
                        title: isEs ? 'Redes Empresariales' : 'Business Networks',
                        desc: isEs ? 'Instalación de cableado estructurado y configuración de redes Wi-Fi empresariales.' : 'Structured cabling and business Wi-Fi setup.'
                    }
                ].map((item, i) => (
                    <div key={i} className="p-8 rounded-[2rem] border transition-all hover:scale-[1.02]" style={{ background: 'rgba(163,230,53,0.02)', borderColor: 'rgba(255,255,255,0.05)' }}>
                        <div className="mb-6">{item.icon}</div>
                        <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                        <p style={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</p>
                    </div>
                ))}
            </div>
            
            {/* Precio del mantenimiento */}
            <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center p-8 md:p-12 rounded-[2rem] border" style={{ background: 'rgba(163,230,53,0.05)', borderColor: 'rgba(163,230,53,0.15)' }}>
                <div>
                    <span className="text-lime-gradient text-[11px] font-mono tracking-[0.2em] uppercase" style={{ color: '#a3e635' }}>
                        {isEs ? 'Mantenimiento de computadores' : 'Computer maintenance'}
                    </span>
                    <p className="mt-3 flex items-baseline gap-2">
                        <span className="text-5xl md:text-7xl font-black tracking-tighter">$80.000</span>
                        <span className="text-sm font-mono" style={{ color: 'rgba(255,255,255,0.5)' }}>COP</span>
                    </p>
                    <ul className="mt-6 space-y-3">
                        {(isEs
                            ? ['Limpieza física interna y externa', 'Cambio de pasta térmica', 'Limpieza general del equipo']
                            : ['Internal and external physical cleaning', 'Thermal paste replacement', 'General cleaning of the computer']
                        ).map((item) => (
                            <li key={item} className="flex items-center gap-3" style={{ color: 'rgba(255,255,255,0.8)' }}>
                                <span className="flex h-6 w-6 items-center justify-center rounded-full" style={{ background: 'rgba(163,230,53,0.15)' }}>
                                    <Check className="w-3.5 h-3.5" style={{ color: '#a3e635' }} />
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="text-left lg:text-right">
                    <h2 className="text-3xl font-bold mb-4">{isEs ? 'Agenda el mantenimiento de tu equipo' : 'Book your computer maintenance'}</h2>
                    <p className="mb-8" style={{ color: 'rgba(255,255,255,0.7)' }}>
                        {isEs ? 'Escríbenos por WhatsApp y coordinamos la fecha en Pitalito.' : 'Message us on WhatsApp and we will schedule it in Pitalito.'}
                    </p>
                    <a href={whatsappLink(isEs ? 'Hola Scryved, quiero agendar el mantenimiento de mi computador ($80.000).' : 'Hi Scryved, I would like to book a computer maintenance (COP 80,000).')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-black transition-all hover:opacity-90" style={{ background: '#a3e635' }}>
                        {isEs ? 'Agendar por WhatsApp' : 'Book on WhatsApp'} <ArrowRight className="w-5 h-5" />
                    </a>
                </div>
            </div>
        </main>
    );
}

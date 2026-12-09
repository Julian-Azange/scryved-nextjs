import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import SmoothScroll from "@/src/components/layout/SmoothScroll";
import Preloader from "@/src/components/ui/Preloader";
import CustomCursor from "@/src/components/ui/CustomCursor";
import CursorGlow from "@/src/components/ui/CursorGlow";
import PromoLoader from "@/src/components/promo/PromoLoader";
import SceneBackground from "@/src/components/3d/SceneBackground";
import Navbar from "@/src/components/layout/Navbar";
import Footer from "@/src/components/sections/Footer";
import Analytics from "@/src/components/seo/Analytics";
import CookieBanner from "@/src/components/ui/CookieBanner";
import SeasonGate from "@/src/components/season/SeasonGate";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import { getTranslations } from 'next-intl/server';
import LocalSchema from "@/src/components/seo/LocalSchema";
import ConsoleSignature from "@/src/components/seo/ConsoleSignature";

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });

  return {
    metadataBase: new URL('https://scryved.com'),
    title: t('title'),
    description: t('description'),
    keywords: t('keywords') + ", desarrollo de software Pitalito, Huila, Colombia, aplicaciones moviles, hardware, software a medida, tecnologia, scryved",
    openGraph: {
      title: t('title'),
      description: t('description'),
      siteName: 'Scryved',
      images: [
        {
          url: t('ogImage'),
          width: 1200,
          height: 630,
        },
      ],
      locale: locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [t('ogImage')],
    },
  };
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Los textos de temporada (Season) no van al proveedor global: los descarga la temporada solo cuando
  // está activa (src/components/season/SeasonRoot.tsx). Así el HTML fuera de temporada no cambia.
  const messages = Object.fromEntries(Object.entries(await getMessages()).filter(([key]) => key !== 'Season'));

  return (
    <html lang={locale}>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-background text-foreground`}>
        <NextIntlClientProvider messages={messages}>
          <LocalSchema />

          {/* 1. Ponemos el Preloader aquí arriba */}
          <Preloader />

          {/* 1.2. Temporada (Navidad y Año Nuevo): se decide en el cliente según la fecha (src/lib/season.ts) */}
          <SeasonGate />

          {/* 1.5. Fondo 3D Global */}
          <div className="fixed inset-0 z-0 pointer-events-none">
            <SceneBackground />
          </div>

          {/* 2. El resto de la app envuelta en SmoothScroll */}
          <SmoothScroll>
            <Navbar />
            {children}
            <Footer />
          </SmoothScroll>

          {/* 3. Cursor interactivo + luz que lo sigue (solo escritorio) */}
          <CursorGlow />
          <CustomCursor />
          
          {/* 4. Banner de Cookies */}
          <CookieBanner />
          
          {/* 5. Analíticas */}
          <Analytics />

          {/* 5.5 Promo de Antojo: carga diferida (src/data/promos.ts para apagarla) */}
          <PromoLoader />

          {/* 6. Firma en la consola (solo producción, sin interfaz) */}
          <ConsoleSignature />

        </NextIntlClientProvider>
      </body>
    </html>
  );
}
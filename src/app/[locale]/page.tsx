import dynamic from 'next/dynamic';
import Hero from "@/src/components/sections/Hero";
import HashScroll from "@/src/components/layout/HashScroll";
import { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const baseUrl = 'https://scryved.com';
  const localePath = locale === 'es' ? '' : `/${locale}`;
  const canonicalUrl = `${baseUrl}${localePath}`;

  return {
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      url: canonicalUrl,
    },
  };
}

// Lazy load below-the-fold components
const Stats = dynamic(() => import("@/src/components/sections/Stats"), { ssr: true });
const Services = dynamic(() => import("@/src/components/sections/Services"), { ssr: true });
const Portfolio = dynamic(() => import("@/src/components/sections/Portfolio"), { ssr: true });
const Pricing = dynamic(() => import("@/src/components/sections/Pricing"), { ssr: true });
const TechService = dynamic(() => import("@/src/components/sections/TechService"), { ssr: true });
const Contact = dynamic(() => import("@/src/components/sections/Contact"), { ssr: true });

export default function HomePage() {
  return (
    <main>
      <HashScroll />
      <Hero />
      <Stats />
      <Services />
      <Portfolio />
      <Pricing />
      <TechService />
      <Contact />
    </main>
  );
}
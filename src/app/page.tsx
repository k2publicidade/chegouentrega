import { ChatWidget } from "@/components/chat";
import { TiersSection } from "@/components/pricing";
import { ClosingCta, SiteFooter } from "@/components/landing/Closing";
import { Features } from "@/components/landing/Features";
import { Flow } from "@/components/landing/Flow";
import { Hero } from "@/components/landing/LandingHero";
import { SiteNav } from "@/components/landing/SiteNav";

/**
 * Landing page.
 *
 * Linguagem visual: o comprovante de entrega — papel, tinta navy e um único
 * azul da marca; dados em monoespaçada. O movimento mora em três lugares:
 * a entrada do hero (uma onda), a história do comprovante (uma vez) e as
 * revelações ao rolar (uma vez cada). Nada fica em loop.
 */
export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-paper font-sans text-ink">
      <SiteNav />
      <Hero />
      <Flow />
      <Features />
      <TiersSection />
      <ClosingCta />
      <SiteFooter />
      <ChatWidget />
    </div>
  );
}

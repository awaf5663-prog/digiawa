/**
 * Entry point for the standalone single-file build.
 *
 * The site itself is a Next.js app; this renders the exact same component tree
 * outside Next so the whole thing can be bundled into one self-contained HTML
 * page (for previewing without a server). Only the three Next-specific pieces
 * are swapped: fonts move to a stylesheet link, the lazy scene import becomes a
 * direct one, and metadata is emitted as real <head> tags at build time.
 *
 * This directory is a preview harness — it is not part of the deployed site.
 */
import { createRoot } from "react-dom/client";
import { Navbar } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { WhatICreate } from "@/components/sections/WhatICreate";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { Lab } from "@/components/sections/Lab";
import { Process } from "@/components/sections/Process";
import { Portfolio } from "@/components/sections/Portfolio";
import { Audience } from "@/components/sections/Audience";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { RequestModal } from "@/components/RequestModal";
import { Scene3D } from "@/components/three/Scene3D";
import { copy } from "@/config/content";

function App() {
  return (
    <SmoothScroll>
      <Scene3D />
      <CustomCursor />
      <Navbar />
      <main id="main">
        <Hero />
        <WhatICreate />
        <ServiceShowcase />
        <Lab />
        <Process />
        <Portfolio />
        <Audience />
        <Contact />
      </main>
      <Footer />
      <RequestModal />
    </SmoothScroll>
  );
}

// In the Next app these live on <html>/<body> in the root layout. The artifact
// skeleton owns those tags, so they're applied here instead.
document.documentElement.lang = "fr";
document.body.classList.add("grain");

const host = document.getElementById("root")!;
createRoot(host).render(
  <>
    <a href="#home" className="skip-link">
      {copy.nav.skip}
    </a>
    <App />
  </>
);

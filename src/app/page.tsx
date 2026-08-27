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
import { SceneMount } from "@/components/three/SceneMount";

export default function HomePage() {
  return (
    <SmoothScroll>
      <SceneMount />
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

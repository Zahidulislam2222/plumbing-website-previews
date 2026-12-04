import React from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { EmergencyStrip } from './components/EmergencyStrip';
import { Services } from './components/Services';
import { HowItWorks } from './components/HowItWorks';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Reviews } from './components/Reviews';
import { WorkGallery } from './components/WorkGallery';
import { ServiceAreas } from './components/ServiceAreas';
import { MessageBuilder } from './components/MessageBuilder';
import { FAQ } from './components/FAQ';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { CONTENT } from './config/page.ts';

export default function App() {
  return (
    <div id="top" className="min-h-screen bg-navy text-slate-100 flex flex-col font-sans selection:bg-aqua selection:text-navy">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-aqua focus:text-slate-950 focus:font-bold"
      >
        {CONTENT.nav.skipLink}
      </a>
      <Navbar />

      <main id="main" className="flex-grow">
        <Hero />
        <EmergencyStrip />
        <Services />
        <HowItWorks />
        <WhyChooseUs />
        <Reviews />
        <WorkGallery />
        <ServiceAreas />
        <MessageBuilder />
        <FAQ />
        <FinalCTA />
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}

import { Advantages } from '../components/Advantages';
import { Cases } from '../components/Cases';
import { Faq } from '../components/Faq';
import { FinalCta } from '../components/FinalCta';
import { Footer } from '../components/Footer';
import { Header } from '../components/Header';
import { Hero } from '../components/Hero';
import { Marquee } from '../components/Marquee';
import { Pricing } from '../components/Pricing';
import { Process } from '../components/Process';
import { Services } from '../components/Services';

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#0f1115] font-sans text-text-dark antialiased">
      <a href="#main" className="skip-link">
        Перейти к основному содержанию
      </a>

      <Header />

      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Services />
        <Cases />
        <Pricing />
        <Process />
        <Advantages />
        <Faq />
        <FinalCta />
      </main>

      <Footer />
    </div>
  );
}

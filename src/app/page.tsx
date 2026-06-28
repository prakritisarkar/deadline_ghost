import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import ProblemSection from "@/components/sections/ProblemSection";
import HowItWorks from "@/components/sections/HowItWorks";
import FeatureGrid from "@/components/sections/FeatureGrid";

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white selection:bg-blood-red selection:text-white">
      <Navbar />

      <div className="relative">
        <HeroSection />
        <ProblemSection />
        <HowItWorks />
        <FeatureGrid />
      </div>

      <Footer />
    </main>
  );
}

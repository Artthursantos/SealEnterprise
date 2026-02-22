import HeroSection from "@/components/landing/HeroSection";
import SocialProofBar from "@/components/landing/SocialProofBar";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import PricingSection from "@/components/landing/PricingSection";
import CtaBannerSection from "@/components/landing/CtaBannerSection";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
    return (
        <main className="bg-brand-bg-light dark:bg-brand-bg-dark">
            <HeroSection />
            <SocialProofBar />
            <HowItWorksSection />
            <FeaturesSection />
            <PricingSection />
            <CtaBannerSection />
            <Footer />
        </main>
    );
}

"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import HeroSection from "@/components/landing/HeroSection";
import SocialProofBar from "@/components/landing/SocialProofBar";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import CtaBannerSection from "@/components/landing/CtaBannerSection";
import Footer from "@/components/landing/Footer";

export default function LandingPage() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001,
    });

    return (
        <>
            {/* Scroll Progress Bar */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-[3px] bg-brand-primary z-[100] origin-left"
                style={{ scaleX }}
            />

            <main className="bg-brand-bg-light dark:bg-brand-bg-dark overflow-x-clip scroll-smooth">
                <HeroSection />
                <SocialProofBar />
                <HowItWorksSection />
                <FeaturesSection />
                <CtaBannerSection />
                <Footer />
            </main>
        </>
    );
}

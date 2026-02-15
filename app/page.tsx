"use client";

import { useEffect } from "react";
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { FeaturedProducts } from "@/components/featured-products"
import { ProductCategories } from "@/components/product-categories"
import { BrandShowcase } from "@/components/brand-showcase"
import { TrustSignals } from "@/components/trust-signals"
import { Footer } from "@/components/footer"

export default function HomePage() {
  useEffect(() => {
    // Manejar scroll cuando se navega con hash
    const handleHashScroll = () => {
      if (window.location.hash === '#categories-section') {
        const categoriesSection = document.getElementById('categories-section');
        if (categoriesSection) {
          // Pequeño delay para asegurar que el DOM esté listo
          setTimeout(() => {
            categoriesSection.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }
      }
    };

    // Ejecutar al cargar la página
    handleHashScroll();

    // También escuchar cambios en el hash
    window.addEventListener('hashchange', handleHashScroll);

    return () => {
      window.removeEventListener('hashchange', handleHashScroll);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <BrandShowcase />
        <ProductCategories />
        <FeaturedProducts />
        <TrustSignals />
      </main>
      <Footer />
    </div>
  )
}

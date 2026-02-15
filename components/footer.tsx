"use client";

import Link from "next/link"
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react"
import { Logo } from "./logo"
import { useCategories } from "@/hooks/use-categories"
import { useRouter, usePathname } from "next/navigation"

export function Footer() {
  const { categories, loading: categoriesLoading } = useCategories();
  const router = useRouter();
  const pathname = usePathname();

  const handleCategoryClick = (categorySlug: string) => {
    router.push(`/categoria/${categorySlug}`);
  };

  const handleViewAllCategories = () => {
    // Si estamos en la página principal, hacer scroll a la sección de categorías
    if (pathname === '/') {
      const categoriesSection = document.getElementById('categories-section');
      if (categoriesSection) {
        categoriesSection.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      // Si estamos en otra página, navegar a la página principal con scroll
      router.push('/#categories-section');
    }
  };

  return (
    <footer className="bg-foreground text-background">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <Logo textClassName="text-primary" />
            <p className="text-background/80 text-sm leading-relaxed">
              Productos Omnilife originales. Nutrición, bienestar y salud natural con calidad garantizada en suplementos
              alimenticios de la más alta calidad.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="text-background/60 hover:text-primary transition-colors">
                <Facebook className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-background/60 hover:text-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-background/60 hover:text-primary transition-colors">
                <Instagram className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-background/60 hover:text-primary transition-colors">
                <Youtube className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/productos" className="text-background/80 hover:text-primary transition-colors">
                  Todos los Productos
                </Link>
              </li>
              <li>
                <Link href="/ofertas" className="text-background/80 hover:text-primary transition-colors">
                  Ofertas Especiales
                </Link>
              </li>
              <li>
                <Link href="/nuevos" className="text-background/80 hover:text-primary transition-colors">
                  Nuevos Productos
                </Link>
              </li>
              <li>
                <Link href="/mas-vendidos" className="text-background/80 hover:text-primary transition-colors">
                  Más Vendidos
                </Link>
              </li>
              <li>
                <Link href="/marcas" className="text-background/80 hover:text-primary transition-colors">
                  Marcas
                </Link>
              </li>
            </ul>
          </div>

          {/* Products Omnilife (moved here) */}
          <div>
            <h3 className="font-semibold mb-4">Productos Omnilife</h3>
            <ul className="space-y-2 text-sm">
              {categoriesLoading ? (
                <li className="text-background/60">Cargando categorías...</li>
              ) : (
                <>
                  {categories.slice(0, 4).map((category) => (
                    <li key={category.id}>
                      <button
                        onClick={() => handleCategoryClick(category.slug)}
                        className="text-background/80 hover:text-primary transition-colors text-left"
                      >
                        {category.name}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      onClick={handleViewAllCategories}
                      className="text-primary hover:text-primary/80 transition-colors font-medium"
                    >
                      Ver todas las categorías →
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-4">Contacto</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-primary" />
                <span className="text-background/80">+57 3004856565</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-primary" />
                <span className="text-background/80">info@essentia.com</span>
              </div>
              <div className="flex items-start space-x-2">
                
               
              </div>
            </div>
          </div>

          
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-background/20 mt-12 pt-8">
          <div className="mb-6 p-4 bg-background/10 rounded-lg border border-background/20">
            <p className="text-background/70 text-xs text-center leading-relaxed">
              Distribuidor independiente Omnilife. 
            </p>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-background/60 text-sm">© 2025 Essentia. Todos los derechos reservados.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link href="/privacidad" className="text-background/60 hover:text-primary text-sm transition-colors">
                Política de Privacidad
              </Link>
              <Link href="/terminos" className="text-background/60 hover:text-primary text-sm transition-colors">
                Términos de Uso
              </Link>
              <Link href="/cookies" className="text-background/60 hover:text-primary text-sm transition-colors">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

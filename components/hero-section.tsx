import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Truck, Shield, RotateCcw } from "lucide-react"

export function HeroSection() {
  return (
    <section className="relative bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-6xl font-bold text-foreground leading-tight">
                Bienvenido a
                <span className="text-primary block">ZuliSalud</span>
                <span className="text-sm text-muted-foreground font-bold block mt-2">Distribuidor independiente Omnilife</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-md">
                Realza tu belleza y cuida tu bienestar con productos diseñados para una vida saludable y radiante.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" asChild className="font-serif">
                <Link href="/productos">
                  Ver Productos
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
             
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap gap-6 pt-8">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Truck className="w-4 h-4 text-primary" />
                <span>Envío contraentrega</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-primary" />
                <span>Productos certificados</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RotateCcw className="w-4 h-4 text-primary" />
                <span>30 días devolución</span>
              </div>
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative">
            {/* Logo in top-right corner */}
            <div className="absolute -top-4 -right-4 z-10">
              <img
                src="/Logo distribuidor independiente omnilife.jpg"
                alt="Logo distribuidor independiente Omnilife"
                className="h-24 w-auto"
              />
            </div>
            <div className="aspect-[3/4] lg:aspect-[4/3] bg-muted rounded-2xl overflow-hidden">
              <img
                src="/images/Imagen portada.png"
                alt="Imagen portada ZuliSalud"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 bg-primary text-primary-foreground p-4 rounded-xl shadow-lg shine-box">
              <div className="text-lg font-bold">Calidad 100%</div>
              <div className="text-sm">Garantizada</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

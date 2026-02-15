import { Shield, Headphones, Award } from "lucide-react"

const trustSignals = [
  {
    icon: Shield,
    title: "Confianza y seguridad",
    description: "Compra directa conmigo, sin intermediarios.",
  },
  {
    icon: Headphones,
    title: "Atención al cliente",
    description: "Te atiendo por WhatsApp, Sin bots, hablas conmigo siempre.",
  },
  {
    icon: Award,
    title: "Garantía y respaldo",
    description: "Productos con garantía y calidad certificada",
  },
]

export function TrustSignals() {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Tu mejor opción para productos de salud y bienestar
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">Tu confianza es nuestra mayor garantía</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trustSignals.map((signal, index) => (
            <div key={index} className="text-center group">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4 group-hover:bg-primary/20 transition-colors">
                <signal.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{signal.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{signal.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

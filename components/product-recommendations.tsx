import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, ShoppingCart } from "lucide-react"

interface ProductRecommendationsProps {
  currentProductId: number
  category: string
}

// En producción, estos deberían venir de Supabase según categoría y marca
const relatedProducts: Array<{
  id: number
  name: string
  price: number
  originalPrice: number | null
  rating: number
  reviews: number
  image: string | null
  badge: string | null
}> = []

export function ProductRecommendations({ currentProductId, category }: ProductRecommendationsProps) {
  const filteredProducts = relatedProducts.filter((product) => product.id !== currentProductId)

  return (
    <section className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Productos Relacionados</h2>
        <p className="text-muted-foreground">Otros productos que podrían interesarte</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
            <CardContent className="p-0">
              <div className="relative">
                <div className="aspect-square bg-muted rounded-t-lg overflow-hidden">
                  <Link href={`/producto/${product.id}`}>
                    <img
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="eager"
                    />
                  </Link>
                </div>
                {product.badge && (
                  <Badge
                    variant={product.badge === "Oferta" ? "destructive" : "secondary"}
                    className="absolute top-3 left-3"
                  >
                    {product.badge}
                  </Badge>
                )}
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    <Link href={`/producto/${product.id}`}>{product.name}</Link>
                  </h3>
                </div>

                <div className="flex items-center gap-1">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-muted-foreground"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">({product.reviews})</span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-foreground">€{product.price}</span>
                    {product.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through">€{product.originalPrice}</span>
                    )}
                  </div>
                  {product.originalPrice && (
                    <span className="text-xs text-green-600 font-medium">
                      Ahorra €{product.originalPrice - product.price}
                    </span>
                  )}
                </div>

                <Button className="w-full font-serif" size="sm">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Añadir al Carrito
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <Button variant="outline" asChild>
          <Link href="/productos">Ver Más Productos</Link>
        </Button>
      </div>
    </section>
  )
}

"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart } from "lucide-react";
import { useFavorites } from "@/contexts/favorites-context";
import { formatCOP } from "@/lib/utils";

export default function FavoritesPage() {
  const {
    state: { items: favorites },
    removeFavorite,
  } = useFavorites();
  // Cart functionality removed - replaced with WhatsApp contact

  const handleContact = (product: any) => {
    const message = encodeURIComponent(
      `Hola! Estoy interesado en el producto: ${product.name} - ${formatCOP(product.price)}`
    );
    const whatsappPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleRemoveFavorite = (productId: number) => {
    removeFavorite(productId);
  };
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Favoritos</h1>
        <p className="text-muted-foreground">Productos que te gustan</p>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No tienes favoritos</h3>
          <p className="text-muted-foreground mb-4">
            Agrega productos a tus favoritos para verlos aquí
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((product) => (
            <Card key={product.id} className="overflow-hidden">
              <div className="relative">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                  loading="eager"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                  onClick={() => handleRemoveFavorite(product.id)}
                >
                  <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                </Button>
                {product.originalPrice && (
                  <Badge className="absolute top-2 left-2 bg-red-500">
                    Oferta
                  </Badge>
                )}
              </div>
              <CardContent className="p-4 min-h-[280px] flex flex-col justify-between">
                <h3 className="font-semibold mb-2">{product.name}</h3>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg font-bold">
                    {formatCOP(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatCOP(product.originalPrice)}
                    </span>
                  )}
                </div>
                {product.rating && (
                  <div className="flex items-center space-x-1 mb-4">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <span
                          key={i}
                          className={`text-sm ${
                            i < Math.floor(product.rating || 0)
                              ? "text-yellow-400"
                              : "text-gray-300"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      ({product.rating})
                    </span>
                  </div>
                )}
                <div className="space-y-2 flex flex-col items-center mt-4">
                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    size="sm"
                    onClick={() => handleContact(product)}
                  >
                    <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.465 3.488"/>
                    </svg>
                    Contáctanos
                  </Button>
                  <Button variant="outline" className="w-full bg-transparent">
                    Ver Producto
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

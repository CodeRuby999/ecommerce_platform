"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Heart, Edit } from "lucide-react";
import { formatCOP } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useFavorites } from "@/contexts/favorites-context";
import { useCurrency } from "@/contexts/currency-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseClient, type DatabaseProduct } from "@/lib/supabaseClient";
import { useAuth } from "@/contexts/auth-context";

// Función para obtener la imagen del producto (igual que en product-grid)
function getProductImage(product: any): string {
  return getCandidateImagePaths(product)[0] || "/placeholder-6lytr.png";
}

function getNextCandidateSrc(product: any, currentIndex: number): string | null {
  const candidates = getCandidateImagePaths(product);
  const nextIndex = currentIndex + 1;
  if (nextIndex < candidates.length) {
    return candidates[nextIndex];
  }
  return null;
}

function getCandidateImagePaths(product: any): string[] {
  const candidates: string[] = [];
  const brandSlug = product.brand_slug?.toLowerCase() || "";
  const productName = (product.name || "").toString();
  const productNameLower = productName.toLowerCase();

  // Imágenes específicas para los productos destacados (máxima prioridad)
  if (productNameLower.includes("shampoo fortificante")) {
    candidates.push("/images/Shampoo Fortificante.png");
  }
  if (productNameLower.includes("omni plus")) {
    candidates.push("/images/OMNI PLUS.webp");
  }
  if (productNameLower.includes("powermaker")) {
    candidates.push("/images/POWERMAKER.webp");
  }
  if (
    productNameLower.includes("espuma limpiadora facial") ||
    productNameLower.includes("espuma limpiadora")
  ) {
    candidates.push("/images/Espuma Limpiadora Facial.png");
  }
  if (productNameLower.includes("fem plus")) {
    candidates.push("/images/FEM Plus.webp");
  }
  if (productNameLower.includes("aloe beta")) {
    candidates.push("/images/ALOE BETA.png");
  }
  if (productNameLower.includes("biocros supreme")) {
    candidates.push("/images/BIOCROS SUPREME.webp");
  }
  if (
    productNameLower.includes("máscara para pestañas") ||
    productNameLower.includes("mascara para pestañas") ||
    productNameLower.includes("mascara para pestanas")
  ) {
    candidates.push("/images/Máscara para Pestañas.jfif");
  }

  // Excepción para productos con caracteres especiales en el nombre
  if (
    productNameLower.includes("paleta") &&
    productNameLower.includes("rosas") &&
    productNameLower.includes("marrones")
  ) {
    candidates.push("/images/Paleta Rosas-Marrones (Colección Latinas).jfif");
    candidates.push("/images/Paleta Rosas-Marrones.webp");
    candidates.push("/images/Paleta Rosas-Marrones.jfif");
    candidates.push("/images/Paleta Rosas-Marrones (Colección Latinas).jfif");
    candidates.push("/images/Paleta Rosas-Marrones.jpeg");
    candidates.push("/images/Paleta Rosas-Marrones.png");
  }

  // Imágenes colocadas por el usuario con el nombre exacto del producto
  const exts = [".webp", ".jfif", ".jpg", ".jpeg", ".png"];
  exts.forEach((ext) => {
    candidates.push(`/images/${productName}${ext}`);
  });

  // featured_image_url desde la BD
  if (product.featured_image_url) {
    candidates.push(product.featured_image_url);
  }

  // Solo usar featured_image_url si existe, sin placeholders falsos
  if (product.featured_image_url) {
    candidates.push(product.featured_image_url);
  }
  return candidates;
}

export function FeaturedProducts() {
  // Cart functionality removed - replaced with WhatsApp contact
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { formatPrice } = useCurrency();
  const router = useRouter();
  const { isAdmin } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState<DatabaseProduct[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeaturedProducts = async () => {
      try {
        setLoading(true);
        const supabase = getSupabaseClient();
        if (!supabase) return;

        // Lista de productos específicos que queremos mostrar
        const productNames = [
          "Shampoo Fortificante",
          "OMNI PLUS",
          "POWERMAKER",
          "Espuma Limpiadora Facial",
          "FEM Plus",
          "ALOE BETA",
          "BIOCROS SUPREME",
          "Máscara para Pestañas",
        ];

        // Buscar productos por nombre
        const { data, error } = await supabase
          .from("products")
          .select(
            "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor"
          )
          .eq("is_published", true)
          .in("name", productNames)
          .order("name", { ascending: true });

        if (error) {
          console.error("Error loading featured products:", error);
          return;
        }

        // Ordenar los productos según el orden especificado
        const orderedProducts = productNames
          .map((name) => data?.find((product) => product.name === name))
          .filter(Boolean) as DatabaseProduct[];

        console.log(
          "🔍 Productos encontrados:",
          orderedProducts.map((p) => p.name)
        );
        console.log("🔍 Productos buscados:", productNames);
        console.log(
          "🔍 Productos no encontrados:",
          productNames.filter((name) => !data?.find((p) => p.name === name))
        );
        console.log("🔍 Total de productos en BD:", data?.length);
        console.log("🔍 Productos encontrados:", orderedProducts.length);

        setFeaturedProducts(orderedProducts);
      } catch (err) {
        console.error("Error loading featured products:", err);
      } finally {
        setLoading(false);
      }
    };

    loadFeaturedProducts();
  }, []);

  const handleContact = (product: DatabaseProduct) => {
    const message = encodeURIComponent(
      `Hola! Estoy interesado en el producto: ${product.name} - ${formatPrice(product.price, "cop")}`
    );
    const whatsappPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleToggleFavorite = (product: DatabaseProduct) => {
    const productId = Number(product.id);
    if (isFavorite(productId)) {
      removeFavorite(productId);
    } else {
      addFavorite({
        id: productId,
        name: product.name,
        price: product.price,
        originalPrice: undefined,
        image: getProductImage(product),
        brand_slug: product.brand_slug,
        rating: product.rating,
        review_count: product.review_count,
      });
    }
  };

  const handleCardClick = (product: DatabaseProduct) => {
    router.push(`/producto/${product.id}`);
  };

  if (loading) {
    return (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">
              Cargando productos destacados...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Productos Destacados
            </h2>
            <p className="text-muted-foreground">
              Descubre nuestros productos más populares y mejor valorados
            </p>
          </div>
          <Link
            href="/productos"
            className="text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Ver todos →
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              No se encontraron productos destacados
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Productos buscados: {productNames.join(", ")}
            </p>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
          {featuredProducts.map((product) => (
            <Card
              key={product.id}
              className="group relative overflow-hidden hover:shadow-lg transition-all duration-300 w-full cursor-pointer"
              onClick={() => handleCardClick(product)}
            >
                  <div className="relative aspect-square overflow-hidden">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="eager"
                      data-index={0}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement & {
                          dataset: { index?: string };
                        };
                        const currentIndex = Number(target.dataset.index || 0);
                        const nextSrc = getNextCandidateSrc(product, currentIndex);
                        if (nextSrc) {
                          target.dataset.index = String(currentIndex + 1);
                          target.src = nextSrc;
                        } else {
                          target.src = "/placeholder-6lytr.png";
                        }
                      }}
                    />
                    {product.badge && (
                      <Badge className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs">
                    {product.badge}
                  </Badge>
                    )}
                  <Button
                    size="sm"
                      variant="secondary"
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 hover:bg-background h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleFavorite(product);
                      }}
                    >
                      <Heart
                        className={`w-3 h-3 ${
                          isFavorite(Number(product.id))
                            ? "fill-current text-red-500"
                            : ""
                        }`}
                      />
                  </Button>

                  {isAdmin && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="absolute top-10 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 hover:bg-background h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/admin/productos/${product.id}`);
                      }}
                      aria-label="Editar producto"
                    >
                      <Edit className="w-3 h-3" />
                    </Button>
                  )}
                </div>

                  <CardContent className="p-3 min-h-[200px] flex flex-col justify-between">
                    <div className="flex items-center gap-1 mb-2">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">
                        {product.rating ? product.rating.toFixed(1) : "0.0"}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ({product.review_count || 0})
                      </span>
                    </div>

                    <h3 className="font-semibold text-sm mb-2 line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-base font-bold text-primary">
                          {formatPrice(product.price, "cop")}
                        </span>
                  </div>

                    <div className="flex justify-center items-center mt-4">
                    <Button
                      size="sm"
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContact(product);
                      }}
                    >
                        <WhatsAppIcon className="w-4 h-4 mr-2" />
                        Contáctanos
                    </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        </div>
        )}
      </div>
    </section>
  );
}

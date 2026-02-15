"use client";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { formatCOP } from "@/lib/utils"
import { useCurrency } from "@/contexts/currency-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Heart, Eye, Edit } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useFavorites } from "@/contexts/favorites-context";
import { ChatWidget } from "@/components/chat-widget";
import { useAuth } from "@/contexts/auth-context";

// Función para construir candidatos de imagen en orden de prioridad
function getCandidateImagePaths(product: any): string[] {
  const candidates: string[] = [];
  const brandSlug = product.brand_slug?.toLowerCase() || "";
  const productName = (product.name || "").toString();
  const productNameLower = productName.toLowerCase();

  // Específicos por producto (máxima prioridad)
  if (
    productNameLower.includes("succesi") &&
    productNameLower.includes("for her")
  ) {
    candidates.push("/images/SUCCESI (FOR HER).webp");
  }
  if (
    productNameLower.includes("fragancia") &&
    productNameLower.includes("kenya") &&
    productNameLower.includes("vergara")
  ) {
    candidates.push("/images/Fragancia Kenya Vergara.jfif");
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

  // Heurísticas por marca y tipo de producto
  if (brandSlug === "omnilife") {
    if (
      productNameLower.includes("omniplus") ||
      productNameLower.includes("energía") ||
      productNameLower.includes("vitalidad")
    ) {
      candidates.push("/omnilife-general-wellbeing.png");
    }
    if (
      productNameLower.includes("deportivo") ||
      productNameLower.includes("muscular") ||
      productNameLower.includes("proteína")
    ) {
      candidates.push("/omnilife-sport-products.png");
    }
    if (
      productNameLower.includes("vitamina") ||
      productNameLower.includes("mineral") ||
      productNameLower.includes("suplemento") ||
      productNameLower.includes("digestivo") ||
      productNameLower.includes("intestinal") ||
      productNameLower.includes("fibra")
    ) {
      candidates.push("/omnilife-nutritional-supplements.png");
    }
  } else if (brandSlug === "seytu") {
    if (
      productNameLower.includes("facial") ||
      productNameLower.includes("rostro") ||
      productNameLower.includes("piel") ||
      productNameLower.includes("limpiador")
    ) {
      candidates.push("/omnilife-personal-care.png");
    }
    if (
      productNameLower.includes("corporal") ||
      productNameLower.includes("cuerpo") ||
      productNameLower.includes("crema") ||
      productNameLower.includes("loción")
    ) {
      candidates.push("/weight-management-products.png");
    }
    if (
      productNameLower.includes("maquillaje") ||
      productNameLower.includes("cosmético") ||
      productNameLower.includes("labial") ||
      productNameLower.includes("sombra")
    ) {
      candidates.push("/makeup-cosmetics.png");
    }
    if (
      productNameLower.includes("fragancia") ||
      productNameLower.includes("perfume") ||
      productNameLower.includes("esencia")
    ) {
      candidates.push("/placeholder-6lytr.png");
    }
  }

  // Sin placeholders genéricos
  return candidates;
}

// Función para obtener imagen apropiada según la categoría y marca
function getProductImage(product: any): string {
  // Mantener por compatibilidad; usamos el primer candidato
  return getCandidateImagePaths(product)[0];
}

// Devuelve el siguiente src candidato según el índice actual
function getNextCandidateSrc(
  product: any,
  currentIndex: number
): string | null {
  const candidates = getCandidateImagePaths(product);
  const nextIndex = currentIndex + 1;
  if (nextIndex < candidates.length) {
    return candidates[nextIndex];
  }
  return null;
}

interface Filters {
  category: string;
  priceRange: [number, number];
  brands: string[];
  colors: string[];
  sizes: string[];
  rating: number;
  inStock: boolean;
  bestSellers: boolean;
  topRated: boolean;
}

interface ProductGridProps {
  viewMode?: "grid" | "list";
  currentPage?: number;
  productsPerPage?: number;
  filters?: Filters;
  sortBy?: string;
  products: Array<{
    id: string | number;
    name: string;
    price: number;
    originalPrice?: number | null;
    rating?: number;
    review_count?: number;
    featured_image_url?: string | null;
    badge?: string | null;
    category_id?: string | null;
    brand?: string | null;
    brand_slug?: string | null;
    colors?: string[];
    sizes?: string[];
    inventory_quantity?: number | null;
    description?: string | null;
  }>;
}

export function ProductGrid({
  viewMode = "grid",
  currentPage = 1,
  productsPerPage = 12,
  filters,
  sortBy = "popularity",
  products,
}: ProductGridProps) {
  const { formatPrice } = useCurrency()
  const router = useRouter();
  const { isAdmin } = useAuth();
  // Cart functionality removed - replaced with WhatsApp contact
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string | number;
    name: string;
    price: number;
  } | null>(null);

  const handleContact = (product: {
    id: string | number;
    name: string;
    price: number;
  }) => {
    setSelectedProduct(product);
    setIsChatOpen(true);
  };

  const handleToggleFavorite = (product: {
    id: string | number;
    name: string;
    price: number;
    originalPrice?: number | null;
    featured_image_url?: string | null;
    brand_slug?: string | null;
    rating?: number;
    review_count?: number;
  }) => {
    const productId = Number(product.id);
    if (isFavorite(productId)) {
      removeFavorite(productId);
    } else {
      addFavorite({
        id: productId,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice || undefined,
        image: getProductImage(product),
        brand_slug: product.brand_slug || undefined,
        rating: product.rating,
        review_count: product.review_count,
      });
    }
  };

  // Filter products based on filters
  const filteredProducts = products.filter((product) => {
    if (
      filters?.priceRange &&
      (product.price < filters.priceRange[0] ||
        product.price > filters.priceRange[1])
    ) {
      return false;
    }

    // Filtro de productos más vendidos (basado en badge "Más Vendido")
    if (filters?.bestSellers && product.badge !== "Más Vendido") {
      return false;
    }

    // Filtro de productos mejor valorados (basado en rating alto)
    if (filters?.topRated && (product.rating || 0) < 4.0) {
      return false;
    }

    return true;
  });

  // Sort products
  filteredProducts.sort((a, b) => {
    switch (sortBy) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating":
        return (b.rating ?? 0) - (a.rating ?? 0);
      case "best-sellers":
        // Priorizar productos con badge "Más Vendido"
        const aIsBestSeller = a.badge === "Más Vendido";
        const bIsBestSeller = b.badge === "Más Vendido";
        if (aIsBestSeller && !bIsBestSeller) return -1;
        if (!aIsBestSeller && bIsBestSeller) return 1;
        // Si ambos tienen o no tienen el badge, ordenar por review_count
        return (b.review_count ?? 0) - (a.review_count ?? 0);
      case "name":
        return a.name.localeCompare(b.name);
      case "newest":
        return Number(b.id) - Number(a.id);
      default: // popularity
        return (b.review_count ?? 0) - (a.review_count ?? 0);
    }
  });

  // Paginate products
  const startIndex = (currentPage - 1) * productsPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  if (viewMode === "list") {
    return (
      <div className="space-y-4">
        {paginatedProducts.map((product, index) => (
          <Card
            key={product.id}
            className="flex cursor-pointer hover:shadow-lg transition-all duration-300"
            onClick={() => {
              const url = `/producto/${product.id}`;
              // @ts-ignore - View Transitions API
              if (document.startViewTransition) {
                // @ts-ignore
                document.startViewTransition(() => router.push(url));
              } else {
                router.push(url);
              }
            }}
          >
            <div className="flex-shrink-0">
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="w-32 h-32 object-cover rounded-l-lg"
                style={{ viewTransitionName: `product-image-${product.name}` }}
                data-index={0}
                loading="eager"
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
            </div>
            <CardContent className="flex-1 p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {product.name}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl font-bold text-foreground">
                      {formatPrice(product.price, "cop")}
                    </span>
                    {product.originalPrice && (
                      <span className="text-muted-foreground line-through">
                        {formatCOP(product.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col justify-center items-center space-y-2 mt-4">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleContact(product);
                    }}
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    size="sm"
                  >
                    <WhatsAppIcon className="w-4 h-4 mr-2" />
                    Contáctanos
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        <ChatWidget
          open={isChatOpen}
          onOpenChange={setIsChatOpen}
          product={selectedProduct}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {paginatedProducts.map((product, index) => (
        <Card
          key={product.id}
          className="group hover:shadow-lg transition-all duration-300 flex flex-col h-full cursor-pointer"
          onClick={() => {
            const url = `/producto/${product.id}`;
            // @ts-ignore - View Transitions API
            if (document.startViewTransition) {
              // @ts-ignore
              document.startViewTransition(() => router.push(url));
            } else {
              router.push(url);
            }
          }}
        >
          <CardContent className="p-4 flex flex-col h-full min-h-[300px]">
            <div className="relative mb-4">
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="w-full h-48 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                style={{ viewTransitionName: `product-image-${product.name}` }}
                data-index={0}
                loading="eager"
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
                <Badge className="absolute top-2 left-2">{product.badge}</Badge>
              )}
              <div className="absolute top-2 right-2 flex space-x-1">
                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 bg-background/80 hover:bg-background"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/admin/productos/${product.id}`);
                    }}
                    aria-label="Editar producto"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-background/80 hover:bg-background"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleFavorite(product);
                  }}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isFavorite(Number(product.id))
                        ? "fill-current text-red-500"
                        : ""
                    }`}
                  />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-background/80 hover:bg-background"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col flex-1 space-y-2 min-h-[140px] justify-between">
              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                {product.name}
              </h3>

              <div className="flex items-center space-x-2">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating || 0)
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                  <span className="text-xs font-medium ml-1">
                    {product.rating ? product.rating.toFixed(1) : "0.0"}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  ({product.review_count || 0})
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-lg font-bold text-foreground">
                    {formatCOP(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through ml-2">
                      {formatCOP(product.originalPrice)}
                    </span>
                  )}
                </div>
                <Badge variant="secondary" className="text-xs">
                  {product.brand_slug || product.brand || "N/A"}
                </Badge>
              </div>

              <div className="flex flex-col justify-center items-center space-y-2 mt-4">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleContact(product);
                  }}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                  size="sm"
                >
                  <WhatsAppIcon className="w-4 h-4 mr-2" />
                  Contáctanos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      <ChatWidget
        open={isChatOpen}
        onOpenChange={setIsChatOpen}
        product={selectedProduct}
      />
    </div>
  );
}


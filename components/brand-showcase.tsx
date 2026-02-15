"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Heart, ArrowRight } from "lucide-react";
import { useCurrency } from "@/contexts/currency-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabaseClient, type DatabaseProduct } from "@/lib/supabaseClient";
import { useFavorites } from "@/contexts/favorites-context";

// Función para obtener la imagen del producto (reutilizada de featured-products)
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

  return candidates;
}

export function BrandShowcase() {
  const { formatPrice } = useCurrency();
  const router = useRouter();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const [omnilifeProducts, setOmnilifeProducts] = useState<DatabaseProduct[]>([]);
  const [seytuProducts, setSeytuProducts] = useState<DatabaseProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [supabaseError, setSupabaseError] = useState(false);

  useEffect(() => {
    const loadBrandProducts = async () => {
      try {
        setLoading(true);
        const supabase = getSupabaseClient();
        if (!supabase) {
          console.error("❌ No se pudo conectar a Supabase");
          setSupabaseError(true);
          setLoading(false);
          return;
        }

        // Cargar productos OMNILIFE
        const { data: omnilifeData, error: omnilifeError } = await supabase
          .from("products")
          .select(
            "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor"
          )
          .eq("is_published", true)
          .eq("brand_slug", "omnilife")
          .limit(6)
          .order("rating", { ascending: false });

        // Cargar productos SEYTÚ
        const { data: seytuData, error: seytuError } = await supabase
          .from("products")
          .select(
            "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor"
          )
          .eq("is_published", true)
          .eq("brand_slug", "seytu")
          .limit(6)
          .order("rating", { ascending: false });

        if (omnilifeError) {
          console.error("Error loading OMNILIFE products:", omnilifeError);
          setOmnilifeProducts([]);
        } else {
          setOmnilifeProducts(omnilifeData || []);
        }

        if (seytuError) {
          console.error("Error loading SEYTÚ products:", seytuError);
          setSeytuProducts([]);
        } else {
          setSeytuProducts(seytuData || []);
        }
      } catch (err) {
        console.error("Error loading brand products:", err);
      } finally {
        setLoading(false);
      }
    };

    loadBrandProducts();
  }, []);

  const handleProductClick = (product: DatabaseProduct) => {
    router.push(`/producto/${product.id}`);
  };

  const handleToggleFavorite = (product: DatabaseProduct, e: React.MouseEvent) => {
    e.stopPropagation();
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
        brand_slug: product.brand_slug ?? undefined,
        rating: product.rating ?? undefined,
        review_count: product.review_count ?? undefined,
      });
    }
  };

  const BrandCard = ({ 
    brandName, 
    brandSlug, 
    products, 
    brandDescription 
  }: { 
    brandName: string; 
    brandSlug: string; 
    products: DatabaseProduct[];
    brandDescription: string;
  }) => (
    <Card className="w-full">
      <CardHeader className="text-center pb-4">
        <div className="flex items-center justify-center gap-3 mb-2">
          <img 
            src={brandSlug === "omnilife" ? "/Logo omnilife.png" : brandSlug === "seytu" ? "/Logo seytu.png" : `/images/${brandSlug}-logo.png`} 
            alt={`${brandName} Logo`}
            className="h-12 w-auto"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = "/placeholder-6lytr.png";
            }}
          />
          <CardTitle className="text-2xl font-bold">{brandName}</CardTitle>
        </div>
        <p className="text-muted-foreground text-sm">{brandDescription}</p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground">Cargando productos...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No hay productos disponibles</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {products.slice(0, 6).map((product) => (
                <div
                  key={product.id}
                  className="group relative overflow-hidden rounded-lg border hover:shadow-md transition-all duration-300 cursor-pointer"
                  onClick={() => handleProductClick(product)}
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
                      onClick={(e) => handleToggleFavorite(product, e)}
                    >
                      <Heart
                        className={`w-3 h-3 ${
                          isFavorite(Number(product.id))
                            ? "fill-current text-red-500"
                            : ""
                        }`}
                      />
                    </Button>
                  </div>
                  <div className="p-3">
                    <div className="flex items-center gap-1 mb-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-xs font-medium">
                        {product.rating ? product.rating.toFixed(1) : "0.0"}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({product.review_count || 0})
                      </span>
                    </div>
                    <h4 className="font-semibold text-sm mb-2 line-clamp-2">
                      {product.name}
                    </h4>
                    <p className="text-sm font-bold text-primary">
                      {formatPrice(product.price, "cop")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link href={`/productos?brand=${brandSlug}`}>
                <Button variant="outline" className="group hover:bg-primary hover:text-primary-foreground hover:border-primary">
                  Ver todos los productos de {brandName}
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );

  if (supabaseError) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Nuestras Marcas
            </h2>
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 max-w-md mx-auto">
              <p className="text-destructive font-medium mb-2">
                ⚠️ Error de Conexión
              </p>
              <p className="text-sm text-muted-foreground">
                No se pudo conectar a la base de datos. Verifica tu conexión a internet y la configuración de Supabase.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Nuestras Marcas
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Descubre la excelencia de nuestras marcas líderes en nutrición y cosmética
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          <BrandCard
            brandName="OMNILIFE"
            brandSlug="omnilife"
            products={omnilifeProducts}
            brandDescription="Productos nutricionales de alta calidad para tu bienestar"
          />
          <BrandCard
            brandName="SEYTÚ"
            brandSlug="seytu"
            products={seytuProducts}
            brandDescription="Cosméticos y productos de belleza para realzar tu naturalidad"
          />
        </div>
      </div>
    </section>
  );
}

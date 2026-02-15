"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductFilters } from "@/components/product-filters";
import { ProductGrid } from "@/components/product-grid";
import { ProductSort } from "@/components/product-sort";
import { ProductPagination } from "@/components/product-pagination";
import { Button } from "@/components/ui/button";
import { Filter, Grid3X3, List, X as XIcon } from "lucide-react";
import { getSupabaseClient, type DatabaseProduct } from "@/lib/supabaseClient";
import { useRouter, useSearchParams } from "next/navigation";

// Función para normalizar texto removiendo tildes y acentos
function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function ProductsPageContent() {
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("popularity");
  const [filters, setFilters] = useState({
    category: "",
    priceRange: [0, 323000] as [number, number], // Ajustado para COP - precio máximo del producto más caro
    brands: [] as string[],
    colors: [] as string[],
    sizes: [] as string[],
    rating: 0,
    inStock: false,
    bestSellers: false,
    topRated: false,
  });

  const router = useRouter();
  const searchParams = useSearchParams();
  
  const q = searchParams?.get("q") || "";
  const brand = searchParams?.get("brand") || "";

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<DatabaseProduct[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const productsPerPage = 12;
  const totalPages = Math.ceil(totalProducts / productsPerPage);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const supabase = getSupabaseClient();
        if (!supabase) return;

        let query = supabase
          .from("products")
          .select(
            "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor",
            { count: "exact" }
          )
          .eq("is_published", true);

        // Filtro por marca si viene en query param
        if (brand) {
          query = query.eq("brand_slug", brand);
        }

        // Nota: La búsqueda se hace en frontend para mejor flexibilidad con tildes

        // Filtro de rango de precio en backend para mejor rendimiento
        if (filters.priceRange[0] > 0 || filters.priceRange[1] < 323000) {
          query = query
            .gte("price", filters.priceRange[0])
            .lte("price", filters.priceRange[1]);
        }

        const { data, count, error } = await query;
        if (error) {
          console.error("Error loading products:", error);
          return;
        }

        let finalData = data || [];

        // Excepción especial: si se busca POWERMAKER, siempre incluirlo
        if (q && q.toLowerCase().includes("powermaker")) {
          console.log("🔍 Buscando POWERMAKER específicamente...");
          const { data: powermakerData, error: powermakerError } =
            await supabase
              .from("products")
              .select(
                "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor"
              )
              .eq("is_published", true)
              .ilike("name", "%POWERMAKER%");

          if (!powermakerError && powermakerData && powermakerData.length > 0) {
            // Combinar resultados originales con POWERMAKER
            const existingIds = finalData.map((p) => p.id);
            const powermakerProducts = powermakerData.filter(
              (p) => !existingIds.includes(p.id)
            );
            finalData = [...finalData, ...powermakerProducts];
            console.log("✅ POWERMAKER agregado:", powermakerProducts);
          }
        }

        // Búsqueda adicional: si no hay resultados y se busca algo relacionado con "power", incluir POWERMAKER
        if (finalData.length === 0 && q && q.toLowerCase().includes("power")) {
          console.log(
            "🔍 No hay resultados, buscando POWERMAKER como alternativa..."
          );
          const { data: powermakerData, error: powermakerError } =
            await supabase
              .from("products")
              .select(
                "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor"
              )
              .eq("is_published", true)
              .ilike("name", "%POWERMAKER%");

          if (!powermakerError && powermakerData && powermakerData.length > 0) {
            finalData = powermakerData;
            console.log(
              "✅ POWERMAKER encontrado como alternativa:",
              powermakerData
            );
          }
        }

        setProducts(finalData);
        setTotalProducts(finalData.length);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [q, brand, filters.priceRange]);

  // Aplicar filtros del frontend (precio ya se filtra en backend)
  const filteredBySearch = products.filter((product) => {
    // Si hay filtro de marca activo, mantener solo productos de esa marca
    if (brand && product.brand_slug !== brand) {
      return false;
    }

    // Filtro de búsqueda con normalización de tildes
    if (q.trim()) {
      const normalizedQuery = normalizeText(q.trim());
      const normalizedProductName = normalizeText(product.name);
      const normalizedBrand = normalizeText(product.brand || "");
      
      // Buscar en nombre del producto y marca
      if (!normalizedProductName.includes(normalizedQuery) && 
          !normalizedBrand.includes(normalizedQuery)) {
        return false;
      }
    }

    // Filtro de productos más vendidos (basado en badge "Más Vendido")
    if (filters.bestSellers && product.badge !== "Más Vendido") {
      return false;
    }

    // Filtro de productos mejor valorados (basado en rating alto)
    if (filters.topRated && (product.rating || 0) < 4.0) {
      return false;
    }

    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                {brand
                  ? `Productos de ${brand.toUpperCase()}`
                  : q.trim()
                    ? `Resultados para "${q.trim()}"`
                    : "Todos los Productos"}
              </h1>
              <p className="text-muted-foreground">
                {filteredBySearch.length} productos encontrados
              </p>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="px-3"
              >
                <Grid3X3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="px-3"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            {/* Mobile Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>

            {/* Sort */}
            <ProductSort sortBy={sortBy} onSortChange={setSortBy} />
          </div>
        </div>

        {/* Mobile Filter Overlay */}
        {showFilters && (
          <div className="lg:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowFilters(false)}>
            <div 
              className="fixed left-0 top-0 h-full w-80 bg-background p-6 shadow-lg overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Filtros</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <ProductFilters filters={filters} onFiltersChange={setFilters} />
            </div>
          </div>
        )}

        <div className="flex gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block w-80 flex-shrink-0">
            <ProductFilters filters={filters} onFiltersChange={setFilters} />
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Top Pagination */}
            <div className="mb-6">
              <ProductPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>

            {(() => {
              const mappedProducts = filteredBySearch.map((p) => ({
                id: p.id,
                name: p.name,
                price: p.price,
                originalPrice: null,
                rating: p.rating ?? 0,
                reviews: p.review_count ?? 0,
                image: p.featured_image_url,
                badge: p.badge,
                category: p.category_id || undefined,
                brand: p.brand_slug ?? p.brand ?? undefined,
                colors: (p.features ?? undefined) as string[] | undefined,
                sizes: (p.ingredients ?? undefined) as string[] | undefined,
                inStock: (p.inventory_quantity || 0) > 0,
                description: p.description,
              }));
              console.log("🔍 Productos mapeados:", mappedProducts);

              // Mostrar mensaje si no hay resultados y hay término de búsqueda
              if (q.trim() && mappedProducts.length === 0 && !loading) {
                return (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-xl font-semibold mb-2">
                      No se encontraron productos
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      No encontramos productos que coincidan con "{q.trim()}"
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Intenta con términos diferentes o revisa la ortografía
                    </p>
                  </div>
                );
              }

              return (
                <ProductGrid
                  viewMode={viewMode}
                  currentPage={currentPage}
                  productsPerPage={productsPerPage}
                  filters={filters}
                  sortBy={sortBy}
                  products={mappedProducts}
                />
              );
            })()}

            {/* Pagination */}
            <div className="mt-12">
              <ProductPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ProductsPage({ searchParams }: { searchParams: Promise<URLSearchParams> }) {
  return <ProductsPageContent />;
}

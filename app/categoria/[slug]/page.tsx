"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductGrid } from "@/components/product-grid";
import { ProductFilters } from "@/components/product-filters";
import { ProductSort } from "@/components/product-sort";
import { ProductPagination } from "@/components/product-pagination";
import { Breadcrumb } from "@/components/breadcrumb";
import { getSupabaseClient, type DatabaseProduct } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Filter, Grid3X3, List } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const slug = params?.slug;

  const [category, setCategory] = useState<any>(null);
  const [products, setProducts] = useState<DatabaseProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState("popularity");
  const [filters, setFilters] = useState({
    category: "",
    priceRange: [0, 200000] as [number, number],
    brands: [] as string[],
    colors: [] as string[],
    sizes: [] as string[],
    rating: 0,
    inStock: false,
  });

  const productsPerPage = 12;
  const totalPages = Math.ceil(totalProducts / productsPerPage);

  useEffect(() => {
    const loadCategoryAndProducts = async () => {
      try {
        setLoading(true);
        const supabase = getSupabaseClient();

        if (!supabase) {
          setError("Supabase no configurado");
          return;
        }

        if (!slug) {
          setError("Categoría no encontrada");
          return;
        }

        // Obtener la categoría por slug
        const { data: categoryData, error: categoryError } = await supabase
          .from("categories")
          .select("*")
          .eq("slug", slug)
          .eq("is_active", true)
          .maybeSingle();

        if (categoryError || !categoryData) {
          setError("Categoría no encontrada");
          return;
        }

        setCategory(categoryData);
        setFilters((prev) => ({ ...prev, category: categoryData.id }));

        // Cargar productos de la categoría
        await loadProductsWithPage(categoryData.id, 1);
      } catch (err) {
        console.error("Error loading category:", err);
        setError("Error al cargar la categoría");
      } finally {
        setLoading(false);
      }
    };

    loadCategoryAndProducts();
  }, [slug]);

  const loadProductsWithPage = async (categoryId: string, page: number) => {
    try {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      const offset = (page - 1) * productsPerPage;

      // Primero obtener los IDs de productos en esta categoría
      const { data: productIds, error: productIdsError } = await supabase
        .from("product_categories")
        .select("product_id")
        .eq("category_id", categoryId);

      if (productIdsError) {
        console.error("Error getting product IDs:", productIdsError);
        setError("Error al cargar los productos");
        return;
      }

      if (!productIds || productIds.length === 0) {
        setProducts([]);
        setTotalProducts(0);
        return;
      }

      // Extraer solo los IDs válidos
      const validIds = productIds
        .map(p => p.product_id)
        .filter(id => id != null && id !== undefined);

      if (validIds.length === 0) {
        setProducts([]);
        setTotalProducts(0);
        return;
      }

      // Construir la consulta de productos
      let query = supabase
        .from("products")
        .select(
          "id,name,brand,brand_slug,price,currency,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients,presentation,flavor",
          { count: "exact" }
        )
        .eq("is_published", true)
        .in("id", validIds);

      // Aplicar ordenamiento
      switch (sortBy) {
        case "price-asc":
          query = query.order("price", { ascending: true });
          break;
        case "price-desc":
          query = query.order("price", { ascending: false });
          break;
        case "rating":
          query = query.order("rating", { ascending: false });
          break;
        case "newest":
          query = query.order("created_at", { ascending: false });
          break;
        default:
          query = query.order("created_at", { ascending: false });
      }

      // Aplicar paginación
      query = query.range(offset, offset + productsPerPage - 1);

      const { data, error: productsError, count } = await query;

      if (productsError) {
        console.error("Error fetching products:", productsError);
        setError("Error al cargar los productos");
        return;
      }

      setProducts(data || []);
      setTotalProducts(count || 0);
    } catch (err) {
      console.error("Error loading products:", err);
      setError("Error al cargar los productos");
    }
  };

  const handleFiltersChange = (newFilters: any) => {
    setFilters(newFilters);
    // Aquí podrías recargar los productos con los nuevos filtros
  };

  const handleSortChange = (newSort: string) => {
    setSortBy(newSort);
    setCurrentPage(1); // Resetear a la primera página
    // Recargar productos con el nuevo ordenamiento
    if (category) {
      loadProductsWithPage(category.id, 1);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Recargar productos para la nueva página usando el valor de page directamente
    if (category) {
      loadProductsWithPage(category.id, page);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-foreground mb-4">
              Cargando...
            </h1>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-foreground mb-4">
              {error || "Categoría no encontrada"}
            </h1>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const breadcrumbItems = [
    { label: "Inicio", href: "/" },
    { label: "Categorías", href: "/productos" },
    { label: category.name, href: "#", current: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Breadcrumb items={breadcrumbItems} />

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-muted-foreground max-w-2xl">
              {category.description}
            </p>
          )}
          <p className="text-sm text-muted-foreground mt-2">
            {totalProducts} producto{totalProducts !== 1 ? "s" : ""} encontrado
            {totalProducts !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className={`w-80 flex-shrink-0`}>
            <ProductFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
            />
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Top Pagination */}
            <div className="mb-6">
              <ProductPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">Ver como:</span>
                <div className="flex items-center border border-border rounded-lg p-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="px-3"
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="px-3"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <ProductSort sortBy={sortBy} onSortChange={handleSortChange} />
            </div>

            {products && products.length > 0 ? (
              <>
                <ProductGrid products={products} />
                {totalPages > 1 && (
                  <div className="mt-8">
                    <ProductPagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No se encontraron productos
                </h3>
                <p className="text-muted-foreground">
                  No hay productos disponibles en esta categoría.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getSupabaseClient, type DatabaseCategory } from "@/lib/supabaseClient";

export type CategoryWithCount = DatabaseCategory & {
  product_count: number;
};

interface CategoriesContextType {
  categories: CategoryWithCount[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

const CategoriesContext = createContext<CategoriesContextType | undefined>(undefined);

// Categorías estáticas para mostrar inmediatamente (basadas en las categorías reales del sistema)
const STATIC_CATEGORIES: CategoryWithCount[] = [
  { 
    id: 'temp-1', 
    name: 'Bebidas refrescantes', 
    slug: 'bebidas-refrescantes', 
    product_count: 0,
    is_active: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: 'temp-2', 
    name: 'Colesterol', 
    slug: 'colesterol', 
    product_count: 0,
    is_active: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: 'temp-3', 
    name: 'Control de azúcar', 
    slug: 'control-de-azucar', 
    product_count: 0,
    is_active: true,
    sort_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: 'temp-4', 
    name: 'Nutrición para niños', 
    slug: 'nutricion-para-ninos', 
    product_count: 0,
    is_active: true,
    sort_order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: 'temp-5', 
    name: 'Peso saludable', 
    slug: 'peso-saludable', 
    product_count: 0,
    is_active: true,
    sort_order: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
];

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<CategoryWithCount[]>(STATIC_CATEGORIES); // ✅ Inicializar con categorías estáticas
  const [loading, setLoading] = useState(false); // ✅ Sin loading inicial
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const fetchCategories = async () => {
    try {
      // ✅ No mostrar loading state - cargar en background
      const supabase = getSupabaseClient();

      if (!supabase) {
        setError("Supabase no configurado");
        return;
      }

      // Obtener categorías activas
      const { data, error: categoriesError } = await supabase
        .from("categories")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });

      if (categoriesError) {
        console.error("Error fetching categories:", categoriesError);
        setError("Error al cargar las categorías");
        return;
      }

      if (!data || data.length === 0) {
        setCategories([]);
        setLoading(false);
        return;
      }

      // Procesar los datos para obtener el conteo de productos usando la tabla puente
      const categoriesWithCount = [];

      for (const category of data || []) {
        try {
          // Primero obtener los IDs de productos en esta categoría
          const { data: productIds, error: productIdsError } = await supabase
            .from("product_categories")
            .select("product_id")
            .eq("category_id", category.id);

          if (productIdsError) {
            console.error(`Error getting product IDs for category ${category.id}:`, productIdsError);
            categoriesWithCount.push({
              ...category,
              product_count: 0,
            });
            continue;
          }

          if (!productIds || productIds.length === 0) {
            categoriesWithCount.push({
              ...category,
              product_count: 0,
            });
            continue;
          }

          // Extraer solo los IDs válidos y asegurar que sean números
          const validIds = productIds
            .map(p => p.product_id)
            .filter(id => {
              // Verificar que el ID sea un número válido
              const numId = Number(id);
              return !isNaN(numId) && numId > 0;
            })
            .map(id => Number(id));

          if (validIds.length === 0) {
            categoriesWithCount.push({
              ...category,
              product_count: 0,
            });
            continue;
          }

          // Contar productos publicados con esos IDs
          const { count, error: countError } = await supabase
            .from("products")
            .select("*", { count: "exact", head: true })
            .eq("is_published", true)
            .in("id", validIds);

          if (countError) {
            console.error(`Error counting products for category ${category.id}:`, countError);
            categoriesWithCount.push({
              ...category,
              product_count: 0,
            });
          } else {
            categoriesWithCount.push({
              ...category,
              product_count: count || 0,
            });
          }
        } catch (err) {
          console.error(`Error processing category ${category.id}:`, err);
          categoriesWithCount.push({
            ...category,
            product_count: 0,
          });
        }
      }

      // ✅ Reemplazar categorías estáticas con las reales
      setCategories(categoriesWithCount);
      setError(null);
    } catch (err) {
      console.error("Error loading categories:", err);
      // ✅ Mantener categorías estáticas si hay error
      setError("Error al cargar las categorías");
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  };

  useEffect(() => {
    // ✅ Cargar categorías reales en background inmediatamente
    fetchCategories();
  }, []);

  const refetch = async () => {
    setHasLoaded(false);
    await fetchCategories();
  };

  return (
    <CategoriesContext.Provider value={{ categories, loading, error, refetch }}>
      {children}
    </CategoriesContext.Provider>
  );
}

export function useCategories() {
  const context = useContext(CategoriesContext);
  if (context === undefined) {
    throw new Error("useCategories must be used within a CategoriesProvider");
  }
  return context;
}

"use client";

import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";

export default function DebugPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAllProducts = async () => {
      try {
        setLoading(true);
        const supabase = getSupabaseClient();
        if (!supabase) return;

        const { data, error } = await supabase
          .from("products")
          .select("id,name,brand,brand_slug,is_published")
          .order("name");

        if (error) {
          console.error("Error loading products:", error);
          return;
        }

        setProducts(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadAllProducts();
  }, []);

  if (loading) {
    return <div className="p-8">Cargando productos...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">
        Debug: Todos los productos en la base de datos
      </h1>
      <p className="mb-4">Total: {products.length} productos</p>

      <div className="space-y-2">
        {products.map((product) => (
          <div key={product.id} className="border p-2 rounded">
            <strong>ID:</strong> {product.id} |<strong>Nombre:</strong>{" "}
            {product.name} |<strong>Marca:</strong> {product.brand} |
            <strong>Brand Slug:</strong> {product.brand_slug} |
            <strong>Publicado:</strong> {product.is_published ? "Sí" : "No"}
          </div>
        ))}
      </div>
    </div>
  );
}

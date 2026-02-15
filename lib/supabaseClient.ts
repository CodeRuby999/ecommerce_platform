import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createBrowserClient } from "@supabase/ssr";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseClient() {
  if (cachedClient) return cachedClient;
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error(
      "❌ Supabase no configurado correctamente. Verifica que las siguientes variables estén definidas en .env.local:",
      "\n- NEXT_PUBLIC_SUPABASE_URL",
      "\n- NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
    return null;
  }

  // Verificar que la URL de Supabase sea válida
  if (!supabaseUrl.includes('supabase.co') && !supabaseUrl.includes('supabase.io')) {
    console.error("❌ URL de Supabase inválida:", supabaseUrl);
    return null;
  }

  try {
    if (typeof window !== "undefined") {
      cachedClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
    } else {
      cachedClient = createClient(supabaseUrl, supabaseAnonKey);
    }
    console.log("✅ Cliente de Supabase inicializado correctamente");
    return cachedClient;
  } catch (error) {
    console.error("❌ Error al crear cliente de Supabase:", error);
    return null;
  }
}

export type DatabaseProduct = {
  id: string;
  name: string;
  brand: string | null;
  brand_slug: string | null;
  price: number;
  currency: string | null;
  category_id?: string | null;
  featured_image_url: string | null;
  rating: number | null;
  review_count: number | null;
  inventory_quantity: number | null;
  description: string | null;
  badge: string | null;
  features?: string[] | null;
  ingredients?: string[] | null;
  presentation?: string | null;
  flavor?: string | null;
};

export type DatabaseCategory = {
  id: string;
  name: string;
  slug: string;
  brand_slug: string | null;
  parent_id: string | null;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

import { notFound } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductGallery } from "@/components/product-gallery";
import { ProductInfo } from "@/components/product-info";
import { ProductRecommendations } from "@/components/product-recommendations";
import { ProductReviews } from "@/components/product-reviews";
import { Breadcrumb } from "@/components/breadcrumb";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const productId = Number(id);
  const supabase = getSupabaseClient();

  if (!supabase) {
    console.warn("Supabase no configurado");
    notFound();
  }

  const { data: product, error } = await supabase
    .from("products")
    .select(
      "id,name,price,brand,brand_slug,featured_image_url,rating,review_count,inventory_quantity,description,badge,features,ingredients"
    )
    .eq("id", productId)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !product) {
    notFound();
  }

  // Obtener las categorías del producto
  const { data: productCategories } = await supabase
    .from("product_categories")
    .select("categories(name, slug)")
    .eq("product_id", productId);

  const firstCategory = productCategories?.[0]?.categories as { name: string; slug: string } | undefined;
  
  const breadcrumbItems = [
    { label: "Inicio", href: "/" },
    { label: "Productos", href: "/productos" },
    {
      label: firstCategory?.name || "General",
      href: `/categoria/${firstCategory?.slug || "general"}`,
    },
    { label: product.name, href: "#", current: true },
  ];

  // Usar la misma función de imágenes que en el grid
  const getProductImage = (product: any): string => {
    return getCandidateImagePaths(product)[0] || "/placeholder-6lytr.png";
  };

  const getCandidateImagePaths = (product: any): string[] => {
    const candidates: string[] = [];
    const brandSlug = product.brand_slug?.toLowerCase() || "";
    const productName = (product.name || "").toString();
    const productNameLower = productName.toLowerCase();
    // Excepción: Paleta Rosas/Marrones (usar guion en el archivo)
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
    if (productNameLower.includes("crema de manos antibacterial")) {
      candidates.push("/images/Crema de Manos Antibacterial.jpg");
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

    // Imágenes colocadas por el usuario con el nombre exacto del producto
    const exts = [".webp", ".jfif", ".jpg", ".jpeg", ".png"];
    exts.forEach((ext) => {
      candidates.push(`/images/${productName}${ext}`);
    });

    // featured_image_url desde la BD (si existe)
    if (product.featured_image_url) {
      candidates.push(product.featured_image_url);
    }
    return candidates;
  };

  const productImage = getProductImage(product);
  const candidates = getCandidateImagePaths(product);
  console.log("🔍 Producto:", product.name);
  console.log("🔍 Candidatos de imagen:", candidates);
  console.log("🔍 Imagen seleccionada:", productImage);
  console.log("🔍 featured_image_url:", product.featured_image_url);

  // Función para generar descripciones detalladas
  const getDetailedDescription = (productName: string): string => {
    const productNameLower = productName.toLowerCase();

    if (productNameLower.includes("shampoo fortificante")) {
      return "El Shampoo Fortificante de Omnilife es una fórmula avanzada diseñada para fortalecer y revitalizar el cabello desde la raíz hasta las puntas. Enriquecido con proteínas naturales y vitaminas esenciales, este shampoo no solo limpia suavemente sino que también repara el daño causado por factores ambientales, químicos y el estrés diario. Su fórmula única penetra profundamente en la fibra capilar, restaurando la elasticidad natural y proporcionando un brillo saludable. Ideal para todo tipo de cabello, especialmente para cabellos débiles, quebradizos o con tendencia a la caída. Con uso regular, notarás un cabello más fuerte, más grueso y con mayor volumen.";
    }

    if (productNameLower.includes("omni plus")) {
      return "OMNI PLUS es el suplemento nutricional más completo de Omnilife, diseñado para proporcionar una nutrición celular óptima. Esta fórmula exclusiva combina vitaminas, minerales, aminoácidos y antioxidantes de alta biodisponibilidad que trabajan en sinergia para mantener la salud general del organismo. OMNI PLUS fortalece el sistema inmunológico, mejora los niveles de energía, apoya la función digestiva y promueve la regeneración celular. Su tecnología de absorción avanzada asegura que los nutrientes lleguen directamente a las células donde más se necesitan. Ideal para personas que buscan una nutrición completa y equilibrada, especialmente útil en épocas de estrés, actividad física intensa o cuando se necesita un apoyo nutricional adicional.";
    }

    if (productNameLower.includes("powermaker")) {
      return "POWERMAKER es la fórmula deportiva premium de Omnilife, diseñada específicamente para atletas y personas que realizan actividad física intensa. Esta bebida energética de alto rendimiento combina proteínas de suero de leche de alta calidad, carbohidratos complejos, aminoácidos ramificados (BCAA) y electrolitos esenciales. POWERMAKER proporciona energía sostenida durante el entrenamiento, acelera la recuperación muscular post-ejercicio y ayuda a construir masa muscular magra. Su fórmula incluye vitaminas del complejo B para el metabolismo energético y minerales como magnesio y potasio para prevenir calambres musculares. Disponible en deliciosos sabores, POWERMAKER es la elección preferida de deportistas profesionales y aficionados que buscan maximizar su rendimiento físico.";
    }

    if (productNameLower.includes("espuma limpiadora facial")) {
      return "La Espuma Limpiadora Facial de Seytu es una fórmula suave y efectiva diseñada para limpiar profundamente la piel sin resecarla. Esta espuma delicada elimina impurezas, exceso de grasa y residuos de maquillaje mientras mantiene el equilibrio natural de la piel. Enriquecida con ingredientes hidratantes y calmantes, la espuma limpia sin causar irritación, dejando la piel fresca, suave y preparada para los siguientes pasos de tu rutina de cuidado facial. Su textura ligera y espumosa se adapta perfectamente a todo tipo de piel, incluyendo pieles sensibles. Con uso regular, notarás una piel más limpia, más clara y con mejor textura.";
    }

    if (productNameLower.includes("crema de manos antibacterial")) {
      return "La Crema de Manos Antibacterial de Seytu combina la hidratación profunda con protección antibacteriana para mantener tus manos suaves y protegidas. Esta fórmula avanzada no solo hidrata intensamente la piel seca y agrietada, sino que también proporciona una barrera protectora contra bacterias y gérmenes. Enriquecida con ingredientes naturales como aloe vera y vitamina E, la crema repara el daño causado por el lavado frecuente, el clima y el uso de productos de limpieza. Su textura no grasa se absorbe rápidamente, dejando las manos suaves y protegidas sin sensación pegajosa. Ideal para uso diario, especialmente en épocas donde la higiene es fundamental.";
    }

    if (productNameLower.includes("aloe beta")) {
      return "ALOE BETA es un suplemento nutricional único que combina los beneficios del aloe vera con betacaroteno y otros nutrientes esenciales. Esta fórmula sinérgica promueve la salud digestiva, fortalece el sistema inmunológico y proporciona antioxidantes naturales que protegen las células del daño oxidativo. El aloe vera contenido en ALOE BETA apoya la función digestiva y la absorción de nutrientes, mientras que el betacaroteno contribuye a la salud visual y de la piel. Su fórmula también incluye vitaminas y minerales que trabajan en conjunto para mantener el bienestar general. Ideal para personas que buscan un apoyo natural para su sistema digestivo e inmunológico.";
    }

    if (productNameLower.includes("biocros supreme")) {
      return "BIOCROS SUPREME es el suplemento nutricional más avanzado de Omnilife, diseñado para proporcionar una nutrición celular de máxima calidad. Esta fórmula exclusiva combina los mejores ingredientes naturales con tecnología de vanguardia para optimizar la salud celular y promover el bienestar general. BIOCROS SUPREME incluye una mezcla única de vitaminas, minerales, aminoácidos y antioxidantes que trabajan en sinergia para fortalecer el sistema inmunológico, mejorar los niveles de energía, apoyar la función cognitiva y promover la regeneración celular. Su tecnología de absorción avanzada asegura que los nutrientes lleguen directamente a las células donde más se necesitan, maximizando su efectividad.";
    }

    if (productNameLower.includes("máscara para pestañas")) {
      return "La Máscara para Pestañas de Seytu es una fórmula revolucionaria que no solo define y alarga las pestañas, sino que también las fortalece y nutre. Esta máscara de larga duración proporciona volumen dramático y longitud natural sin grumos ni manchas. Su cepillo ergonómico está diseñado para separar y definir cada pestaña individualmente, creando un look profesional y elegante. La fórmula incluye ingredientes nutritivos que fortalecen las pestañas con el uso regular, promoviendo su crecimiento saludable. Resistente al agua y al sudor, esta máscara mantiene tu look perfecto durante todo el día. Ideal para crear un look dramático o natural, dependiendo de la cantidad de aplicaciones.";
    }

    // Descripción por defecto si no coincide con ningún producto específico
    return (
      product.description ||
      "Este producto de alta calidad está diseñado para satisfacer tus necesidades específicas. Formulado con ingredientes cuidadosamente seleccionados, ofrece resultados excepcionales que superan las expectativas. Su diseño innovador y tecnología avanzada lo convierten en una elección confiable para el cuidado personal y el bienestar general."
    );
  };

  const galleryImages = candidates.length > 0 ? candidates : ["/placeholder-6lytr.png"];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Breadcrumb items={breadcrumbItems} />

        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <ProductGallery images={galleryImages} productName={product.name} />
          <ProductInfo
            product={{
              id: Number(product.id),
              name: product.name,
              price: Number(product.price),
              originalPrice: undefined,
              rating: Number(product.rating || 0),
              reviews: Number(product.review_count || 0),
              badge: product.badge || undefined,
              brand: product.brand || product.brand_slug || "",
              sku: String(product.id),
              inStock: Boolean(product.inventory_quantity > 0),
              stockCount: Number(product.inventory_quantity || 0),
              colors: [],
              storageOptions: [],
              description: getDetailedDescription(product.name),
              features: product.features || [],
              specifications: {},
              shipping: {
                free: true,
                estimatedDays: "2-5 días hábiles",
                express: "Entrega express disponible",
              },
              warranty: "Garantía de 6 meses",
              returnPolicy: "Devolución en 15 días",
            }}
          />
        </div>

        <ProductReviews
          productId={Number(product.id)}
          rating={Number(product.rating || 0)}
          reviewCount={Number(product.review_count || 0)}
        />

        <ProductRecommendations
          currentProductId={Number(product.id)}
          category={firstCategory?.slug || "general"}
        />
      </main>

      <Footer />
    </div>
  );
}

"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { useCategories } from "@/hooks/use-categories";
import { Skeleton } from "@/components/ui/skeleton";

// Función para obtener la imagen apropiada según la categoría
function getCategoryImage(
  categoryName: string,
  brandSlug: string | null
): string {
  const name = categoryName.toLowerCase();
  let imagePath = "/placeholder-6lytr.png"; // Default

  // Categorías Omnilife
  if (brandSlug === "omnilife") {
    if (name.includes("energía") || name.includes("bienestar")) {
      imagePath = "/Energia y bienestar.webp";
    }
    if (name.includes("deportiva") || name.includes("deportivo")) {
      imagePath = "/Nutricion deportiva.jpg";
    }
    if (name.includes("digestiva") || name.includes("digestivo")) {
      imagePath = "/Salud digestiva.jpg";
    }
  }

  // Categorías Seytu
  if (brandSlug === "seytu") {
    if (name.includes("facial") || name.includes("rostro")) {
      imagePath = "/Cuidado facial.avif";
    }
    if (name.includes("corporal") || name.includes("cuerpo")) {
      imagePath = "/cuidado corporal.jpg";
    }
    if (name.includes("maquillaje") || name.includes("cosmético")) {
      imagePath = "/Maquillaje.webp";
    }
    if (name.includes("fragancia") || name.includes("perfume")) {
      imagePath = "/images/Fragancias.webp";
    }
  }

  // Categorías específicas por nombre
  if (name.includes("bebidas refrescantes") || name.includes("refrescante")) {
    imagePath = "/bebidas refrescantes.jpeg";
  }
  if (name.includes("colesterol")) {
    imagePath = "/Colesterol.jpg";
  }
  if (name.includes("control de azúcar") || name.includes("control de azucar") || name.includes("azúcar") || name.includes("azucar")) {
    imagePath = "/Control de azucar.jpeg";
  }
  if (name.includes("nutrición para niños") || name.includes("nutricion para niños") || name.includes("nutrición para ninos") || name.includes("nutricion para ninos") || name.includes("niños") || name.includes("ninos")) {
    imagePath = "/Nutricion para niños.jpeg";
  }
  if (name.includes("peso saludable")) {
    imagePath = "/Peso saludable.jpeg";
  }
  if (name.includes("sistema circulatorio") || name.includes("circulatorio")) {
    imagePath = "/Sistema circulatorio.jpeg";
  }
  if (name.includes("sistema endocrino") || name.includes("endocrino")) {
    imagePath = "/Sistema endocrino.png";
  }
  if (name.includes("sistema inmunológico") || name.includes("sistema imunologico") || name.includes("inmunológico") || name.includes("imunologico")) {
    imagePath = "/Sistema imunologico.jpeg";
  }
  if (name.includes("sistema muscular") || name.includes("muscular")) {
    imagePath = "/Sistema muscular.jpeg";
  }
  if (name.includes("sistema nervioso") || name.includes("nervioso")) {
    imagePath = "/Sistema nervioso.jpg";
  }
  if (name.includes("sistema óseo") || name.includes("sistema oseo") || name.includes("óseo") || name.includes("oseo")) {
    imagePath = "/Sistema oseo.webp";
  }
  if (name.includes("sistema reproductor femenino") || name.includes("reproductor femenino") || name.includes("femenino")) {
    imagePath = "/Sistema reproductor femenino.webp";
  }
  if (name.includes("sistema reproductor masculino") || name.includes("reproductor masculino") || name.includes("masculino")) {
    imagePath = "/Sistema reproductor masculino.jpeg";
  }
  if (name.includes("sistema tegumentario") || name.includes("tegumentario")) {
    imagePath = "/Sistema tegumentario.jpeg";
  }
  if (name.includes("sistema urinario") || name.includes("urinario")) {
    imagePath = "/Sistema urinario.jpeg";
  }

  console.log(
    `🎨 Category: "${categoryName}" (${brandSlug}) -> Image: ${imagePath}`
  );
  return imagePath;
}

// Función para crear filas siguiendo el patrón (2,3,2,3)
function createCategoryRows(categories: any[]) {
  const rows = [];
  let currentIndex = 0;
  
  while (currentIndex < categories.length) {
    const remainingCategories = categories.length - currentIndex;
    
    // Determinar el patrón basado en el índice de la fila
    // Patrón: 2,3,2,3,2,3... (repite cada 4 filas)
    const patternIndex = rows.length % 4; // 0,1,2,3,0,1,2,3...
    const shouldBeTwo = patternIndex === 0 || patternIndex === 2; // Posiciones 0 y 2
    
    if (shouldBeTwo && remainingCategories >= 2) {
      // Fila de 2 categorías
      rows.push({
        type: 'two',
        categories: categories.slice(currentIndex, currentIndex + 2)
      });
      currentIndex += 2;
    } else if (!shouldBeTwo && remainingCategories >= 3) {
      // Fila de 3 categorías
      rows.push({
        type: 'three',
        categories: categories.slice(currentIndex, currentIndex + 3)
      });
      currentIndex += 3;
    } else {
      // Si no hay suficientes categorías para el patrón, usar lo que queda
      if (remainingCategories > 0) {
        // Si solo queda 1 categoría, centrarla como si fuera una fila de 2
        if (remainingCategories === 1) {
          rows.push({
            type: 'single-centered',
            categories: categories.slice(currentIndex)
          });
        } else {
          // Si quedan 2 o más, usar el tipo 'remaining'
          rows.push({
            type: 'remaining',
            categories: categories.slice(currentIndex)
          });
        }
      }
      break;
    }
  }
  
  return rows;
}

// Componente para renderizar una categoría
function CategoryCard({ category, size = 'large' }: { category: any; size?: 'large' | 'medium' | 'small' }) {
  const imageSize = size === 'large' ? 'w-32 h-32' : size === 'medium' ? 'w-20 h-20' : 'w-16 h-16';
  const titleSize = size === 'large' ? 'text-xl' : size === 'medium' ? 'text-lg' : 'text-base';
  const spacingSize = size === 'large' ? 'space-x-6' : size === 'medium' ? 'space-x-4' : 'space-x-3';
  
  return (
    <Link href={`/categoria/${category.slug}`}>
      <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-48">
        <CardContent className="p-6 h-full flex items-center">
          <div className={`flex items-center ${spacingSize} w-full`}>
            <div className={`${imageSize} bg-muted rounded-lg overflow-hidden flex-shrink-0`}>
              <img
                src={getCategoryImage(category.name, category.brand_slug)}
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="eager"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  console.error(`Error loading image for ${category.name}:`, target.src);
                  target.src = "/placeholder-6lytr.png";
                }}
              />
            </div>
            <div className="flex-1">
              <h3 className={`${titleSize} font-semibold text-foreground group-hover:text-primary transition-colors mb-2`}>
                {category.name}
              </h3>
              {size === 'large' && (
                <p className="text-sm text-muted-foreground mb-2">
                  {category.description || "Descubre nuestra selección de productos"}
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                {category.product_count} producto{category.product_count !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function ProductCategories() {
  const { categories, loading, error } = useCategories();

  if (loading) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Categorías de Productos
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Encuentra suplementos y maquillajes disponibles en diferentes
              categorías, diseñados para acompañar tu salud, energía y belleza.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 justify-items-center">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index} className="h-full">
                <CardContent className="p-6 text-center h-full flex flex-col">
                  <Skeleton className="aspect-square bg-muted rounded-lg mb-4" />
                  <Skeleton className="h-6 w-full mb-2" />
                  <Skeleton className="h-4 w-20 mx-auto" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Categorías de Productos
            </h2>
            <p className="text-muted-foreground">
              Error al cargar las categorías. Por favor, intenta de nuevo.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="categories-section" className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Categorías de Productos
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Encuentra suplementos y maquillajes disponibles en diferentes
            categorías, diseñados para acompañar tu salud, energía y belleza.
          </p>
        </div>

        {/* Layout dinámico siguiendo el patrón (2,3,2,3) */}
        <div className="flex flex-col gap-6 max-w-7xl mx-auto">
          {createCategoryRows(categories).map((row, rowIndex) => (
            <div key={rowIndex}>
              {row.type === 'two' && (
                <div className="flex flex-col lg:flex-row lg:flex-wrap lg:justify-center gap-6">
                  {row.categories.map((category) => (
                    <div key={category.id} className="w-full lg:w-[calc(40%-12px)]">
                      <CategoryCard category={category} size="large" />
                    </div>
                  ))}
                </div>
              )}
              
              {row.type === 'three' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-none">
                  {row.categories.map((category) => (
                    <CategoryCard key={category.id} category={category} size="large" />
                  ))}
                </div>
              )}

              {row.type === 'remaining' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {row.categories.map((category) => (
                    <CategoryCard key={category.id} category={category} size="small" />
                  ))}
                </div>
              )}

              {row.type === 'single-centered' && (
                <div className="flex flex-col lg:flex-row lg:flex-wrap lg:justify-center gap-6">
                  {row.categories.map((category) => (
                    <div key={category.id} className="w-full lg:w-[calc(40%-12px)]">
                      <CategoryCard category={category} size="large" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

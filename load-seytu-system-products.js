const { createClient } = require("@supabase/supabase-js");
require("dotenv").config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log("❌ Variables de entorno no configuradas");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Datos provistos por el usuario
const userCatalogData = {
  catalogo_seytu_2025: {
    linea_system: [
      {
        categoria: "SYSTEM Spot-Specialist",
        productos: [
          {
            nombre: "Dermolimpiador",
            precio: "$84.000",
            codigo: "9501187",
            caracteristicas: [
              "Limpia la piel sin secarla y sin dejar efecto de tirantez",
              "Remueve impurezas y limpia los poros a profundidad",
              "Disminuye la acumulación de impurezas y sebo en el rostro",
              "Uso diario",
              "Día y noche",
              "Libre de fragancia",
            ],
            ingredientes: ["Ácido Salicílico", "Postbióticos", "Alantoína"],
          },
          {
            nombre: "Suero Perfeccionador",
            precio: "$83.000",
            codigo: "9501188",
            caracteristicas: [
              "Disminuye la apariencia de piel brillosa",
              "Controla la producción de sebo durante el día",
              "Mejora la apariencia de la piel con un acabado mate",
              "Uso diario",
              "Día y noche",
              "Libre de fragancia",
            ],
            ingredientes: ["MultiSal™ Sebum Control 5%", "Niacinamida 4%"],
          },
          {
            nombre: "Gel Localizado",
            precio: "$109.000",
            codigo: "9501189",
            caracteristicas: [
              "Disminuye el tamaño y enrojecimiento de brotes",
              "Ayuda a desobstruir los poros de manera continua",
              "Evita la acumulación de impurezas, disminuyendo la aparición de nuevos brotes",
              "Se recomienda reaplicar de 2 a 3 veces al día",
              "Uso diario",
              "Día y noche",
              "Libre de fragancia",
            ],
            ingredientes: [
              "Ácido Salicílico 2%",
              "Postbióticos",
              "Madecassoside",
            ],
          },
        ],
      },
      {
        categoria: "SYSTEM Time-Specialist",
        productos: [
          {
            nombre: "Crema de Día FPS 30",
            precio: "$154.600",
            codigo: "9501178",
            caracteristicas: [
              "Combate los signos de la edad",
              "Estimula la producción de colágeno y elastina",
              "Mejora la textura y firmeza de la piel",
              "Día",
              "Vegano",
              "Uso diario",
              "FPS 30",
              "Libre de fragancia",
            ],
            ingredientes: [
              "Bakuchiol",
              "Ácido Hialurónico de bajo peso molecular",
              "Lipowheat™",
              "Niacinamida (3%)",
            ],
          },
          {
            nombre: "Suero de Noche",
            precio: "$154.800",
            codigo: "9501174",
            caracteristicas: [
              "Mejora la apariencia de las líneas de expresión",
              "Disminuye los signos de cansancio e hinchazón de la piel",
              "Incrementa la firmeza y elasticidad",
              "Noche",
              "Libre de fragancia",
            ],
            ingredientes: [
              "Bakuchiol",
              "Ácido Hialurónico de bajo peso molecular",
              "Lipowheat™",
              "Retinol",
              "Péptidos",
              "Niacinamida (5%)",
            ],
          },
          {
            nombre: "Crema para Contorno de Ojos",
            precio: "$99.400",
            codigo: "9501179",
            caracteristicas: [
              "Efecto lifting en la mirada",
              "Reduce la apariencia de las bolsas y ojeras",
              "Brinda firmeza y elasticidad al contorno",
              "Día y Noche",
            ],
            ingredientes: [
              "Bakuchiol",
              "Ácido Hialurónico de bajo peso molecular",
              "Lipowheat™",
              "Péptidos",
              "Isoflavonas",
            ],
          },
        ],
      },
      {
        categoria: "SYSTEM Hair-Specialist",
        productos: [
          {
            nombre: "Shampoo Fortificante",
            precio: "$107.400",
            codigo: "9504024",
            caracteristicas: [
              "Colabora en reducir la caída del cabello",
              "Favorece el fortalecimiento capilar",
              "Recupera el brillo e hidratación del cabello",
              "Protege el cuero cabelludo",
              "Libre de sulfatos",
              "Vegano",
              "Para todo tipo de cabello",
            ],
            ingredientes: [
              "Capilia longa™",
              "Extracto de caléndula",
              "Extracto de tomillo",
              "Extracto de aloe vera",
            ],
          },
          {
            nombre: "Loción Capilar Fortificante",
            precio: "$146.500",
            codigo: "9501181",
            caracteristicas: [
              "Controla la caída del cabello",
              "Fomenta la microcirculación",
              "Estimula el crecimiento del cabello",
              "Recupera y aumenta el volumen capilar",
            ],
            ingredientes: ["Capilia longa™", "Extracto de tomillo"],
          },
        ],
      },
      {
        categoria: "SYSTEM Luminous-Specialist",
        productos: [
          {
            nombre: "Gel Anti-manchas",
            precio: "$135.500",
            codigo: "9501197",
            caracteristicas: [
              "Reduce la apariencia de las manchas oscuras",
              "Mejora la textura y el tono uniforme",
              "Brinda una exfoliación suave",
              "Proporciona luminosidad en la piel",
              "Noche",
              "Libre de fragancia",
              "Libre de alcohol",
            ],
            ingredientes: [
              "Extracto de Raíz de Mulberry",
              "Niacinamida al 4%",
              "Ácido mandélico 7%",
              "Ácido tranexámico 3%",
            ],
          },
          {
            nombre: "Crema para Manos, Cuello y Escote",
            precio: "$125.700",
            codigo: "9501200",
            caracteristicas: [
              "Previene y minimiza los léntigos",
              "Unifica el tono de la piel",
              "Retiene la hidratación en la piel",
              "Uso diario",
              "Día y noche",
            ],
            ingredientes: [
              "Extracto de Raíz de Mulberry",
              "Niacinamida al 4%",
              "Delentigo™",
            ],
          },
        ],
      },
    ],
    omniplus: [
      {
        nombre: "Omniplus Gel Premium",
        precio: "$64.800",
        codigo: "9501134",
        caracteristicas: [
          "Hidrata y acondiciona",
          "Mejora la elasticidad y flexibilidad de la piel",
          "Brinda hidratación a la piel",
          "Uso diario",
          "Día y noche",
        ],
      },
      {
        nombre: "Bálsamo Labial Omniplus FPS 15",
        precio: "$60.200",
        codigo: "9501146",
        caracteristicas: [
          "Fórmula hidratante de textura suave",
          "Protege los labios de los rayos UVA y UVB",
          "Sin sensación grasa",
          "Uso diario",
          "Día y noche",
          "FPS 15",
        ],
      },
      {
        nombre: "Shampoo con Extractos Herbales de Origen Natural",
        precio: "$37.400",
        codigo: "9504033",
        caracteristicas: [
          "Brinda suavidad",
          "Hidratación balanceada",
          "Proporciona brillo intenso",
          "Vegano",
          "Para todo tipo de cabello",
          "Con extracto de Omniplus",
        ],
      },
      {
        nombre: "Acondicionador con Extractos Herbales de Origen Natural",
        precio: "$37.400",
        codigo: "9504045",
        caracteristicas: [
          "Brinda acondicionamiento a la fibra capilar",
          "Fórmula hidratante que aporta vitalidad, brillo y suavidad",
          "Vegano",
          "Para todo tipo de cabello",
          "Con extracto de Omniplus",
        ],
      },
      {
        nombre: "Gel Fijador para el Cabello",
        precio: "$35.400",
        codigo: "9504032",
        caracteristicas: [
          "Ideal para conservar tu peinado durante todo el día",
          "Libre de alcohol",
          "No deja residuos",
          "Para todo tipo de cabello",
          "Con extracto de Omniplus",
        ],
      },
    ],
    capilar: [
      {
        nombre: "Shampoo de Cuidado Especial para Cabello Débil",
        precio: "$57.900",
        codigo: "9504041",
        caracteristicas: [
          "Formulado con activos para fortalecer el cabello",
          "Brinda mayor hidratación y acondicionamiento",
          "Otorga brillo, suavidad y flexibilidad",
          "Para cabello dañado",
        ],
        ingredientes: ["Extracto de guaraná", "Biotina"],
      },
      {
        nombre: "Mascarilla Reparadora Capilar",
        precio: "$68.000",
        codigo: "9504044",
        caracteristicas: [
          "Acondiciona intensamente el cabello",
          "Restaura las fibras frágiles, resecas y dañadas",
          "Brinda un cabello sedoso, manejable y brillante",
          "Para cabello dañado",
          "Para todo tipo de cabello",
          "Disminuye el frizz",
          "Úsala de medios a puntas",
        ],
        ingredientes: [
          "Queratina hidrolizada",
          "Extracto de algas marinas",
          "Extracto de ínula",
        ],
      },
      {
        nombre: "Complejo Multivitamínico Capilar",
        precio: "$124.800",
        codigo: "9501154",
        caracteristicas: [
          "Tratamiento intensivo para el cabello reseco y maltratado",
          "Actúa como reestructurador de las fibras capilares",
          "Acondicionamiento perfecto y brillo intenso",
          "Para todo tipo de cabello",
          "Para cabello dañado",
          "Aumenta el brillo",
        ],
        ingredientes: [
          "Queratina hidrolizada",
          "Vitaminas y 9 extractos de origen natural",
        ],
      },
      {
        nombre: "Tinte Permanente Sin Amoniaco",
        precio: "$67.700",
        codigo: "9518046",
        caracteristicas: [
          "Fórmula de última generación que tiñe tu cabello sin dañarlo",
          "Ayuda a fortalecer el cabello, devolviéndole su elasticidad y resistencia",
          "100% libre de amoniaco",
          "Para todo tipo de cabello",
        ],
        ingredientes: ["Queratina hidrolizada", "Bisabolol"],
        colores: [
          "1/00 Negro Natural",
          "3/00 Castaño Oscuro",
          "5/00 Castaño Claro",
          "6/34 Moka",
          "6/66 Rojo",
          "7/00 Rubio Claro",
          "9/00 Rubio Extra Claro",
        ],
      },
      {
        nombre: "Shampoo Color Protect",
        precio: "$57.900",
        codigo: "9504042",
        caracteristicas: [
          "Protege el color y el cabello después de teñirlo",
          "Mayor poder reparador en las fibras del cabello",
          "Brillo intenso y flexibilidad",
          "Vegano",
          "Cabello procesado",
        ],
        ingredientes: [
          "Extracto de melocotón",
          "Extracto de semilla de girasol",
        ],
      },
    ],
    corporal: [
      {
        nombre: "Crema Corporal para Piel de Naranja",
        precio: "$112.000",
        codigo: "9501078",
        caracteristicas: [
          "Ideal para trabajar y prevenir las zonas con piel de naranja",
          "Fórmula ligera y de rápida absorción",
          "Hidrata y suaviza la piel",
          "Uso diario",
          "Ingredientes de origen natural",
          "Día y noche",
        ],
        ingredientes: [
          "Cafeína",
          "L-Carnitina",
          "Manteca de karité",
          "Centella asiática",
        ],
      },
      {
        nombre: "Gel-crema para Estrías",
        precio: "$108.600",
        codigo: "9501186",
        caracteristicas: [
          "Ayuda a prevenir y atenuar la apariencia de las estrías",
          "Mejora la textura y suavidad de la piel",
          "Consistencia ligera",
          "Vegano",
          "Uso diario",
          "Día y noche",
        ],
        ingredientes: [
          "Striover™",
          "Extracto de centella asiática",
          "Ácido hialurónico",
          "Manteca de karité",
        ],
      },
      {
        nombre: "Crema de Manos Antibacterial",
        precio: "$13.700",
        codigo: "9501141",
        caracteristicas: [
          "Limpia sin resecar la piel",
          "Elimina el 99.99% de las bacterias",
          "Brinda humectación",
          "Vegano",
          "Libre de alcohol",
        ],
        aromas: ["Vainilla", "Manzana-Pera", "Sandía-Melón"],
      },
      {
        nombre: "Jabón Líquido Exfoliante Coco Vainilla",
        precio: "$20.600",
        codigo: "8916007",
        caracteristicas: [
          "Limpia a profundidad manteniendo la hidratación",
          "Exfolia delicadamente la piel",
          "Textura suave para la limpieza diaria de la piel",
          "Plástico vegetal",
        ],
      },
      {
        nombre: "Loción Corporal Coco Vainilla",
        precio: "$56.300",
        codigo: "8916010",
        caracteristicas: [
          "Hidrata y protege la piel",
          "Textura ligera y de rápida absorción",
        ],
      },
      {
        nombre: "Crema para Manos Coco Vainilla",
        precio: "$50.600",
        codigo: "8916013",
        caracteristicas: [
          "Humecta y brinda suavidad",
          "Brinda elasticidad y firmeza a la piel",
          "Sin sensación grasosa",
        ],
      },
      {
        nombre: "Jabón Líquido Corporal Frutos Rojos",
        precio: "$52.700",
        codigo: "8916015",
        caracteristicas: [
          "Limpia e hidrata la piel",
          "Brinda a la piel una apariencia renovada",
          "Ideal para la limpieza diaria corporal",
        ],
      },
      {
        nombre: "Loción Corporal Frutos Rojos",
        precio: "$56.300",
        codigo: "8916009",
        caracteristicas: [
          "Suaviza y humecta la piel",
          "Con micropartículas, para una piel iluminada y radiante",
          "Fórmula ligera con extractos de origen natural, ricos en vitaminas y antioxidantes",
        ],
      },
      {
        nombre: "Crema para Manos Frutos Rojos",
        precio: "$20.600",
        codigo: "8916012",
        caracteristicas: [
          "Brinda hidratación y suavidad a las manos",
          "Promueve elasticidad y firmeza",
          "Sin sensación grasosa",
        ],
      },
    ],
    resultados_clinicos: {
      system_spot_specialist: {
        duracion_panel: "90 días",
        participantes: 50,
        resultados: {
          disminucion_imperfecciones: "96% de los panelistas",
          disminucion_puntos_negros: "94% de los panelistas",
          disminucion_brillo_facial: "92% de los panelistas",
          mejora_apariencia_poros: "94% de los panelistas",
        },
      },
      system_time_specialist: {
        duracion_panel: "90 días",
        participantes: 70,
        resultados: {
          "4_semanas": "Piel con apariencia más uniforme",
          "6_semanas": "Piel más hidratada",
          "8_semanas":
            "Piel más suave y disminución en la apariencia de manchas y líneas de expresión",
          "10_semanas": "Piel más luminosa",
          "90_dias": "Reduce significativamente la apariencia de las arrugas",
        },
      },
      system_hair_specialist: {
        duracion_panel: "90 días",
        participantes: 70,
        resultados: {
          aumento_volumen_crecimiento: "94% del panel",
          cabello_con_fuerza: "84% del panel",
          disminucion_caida_capilar: "97% del panel",
        },
      },
      system_luminous_specialist: {
        duracion_panel: "6 semanas",
        participantes: 50,
        resultados: {
          disminucion_intensidad_manchas_rostro: "94% del panel",
          disminucion_manchas_manos_cuello_escote: "95% del panel",
          menor_cantidad_manchas_oscuras: "90% del panel",
        },
      },
    },
  },
};

function cleanPrice(priceString) {
  if (!priceString) return 0;
  return parseInt(String(priceString).replace(/[^\d]/g, ""));
}

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function generateProductSku(productName) {
  return (
    "SEYTU-" +
    productName
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Z0-9\s]/g, "")
      .replace(/\s+/g, "_")
      .substring(0, 20) +
    "-" +
    Date.now().toString().slice(-6)
  );
}

function buildFlavor(obj) {
  if (!obj) return "";
  if (Array.isArray(obj.aromas)) return obj.aromas.join(", ");
  if (Array.isArray(obj.colores)) return obj.colores.join(", ");
  if (Array.isArray(obj.tonos)) return obj.tonos.join(", ");
  return "";
}

function truncateText(text, max = 100) {
  if (text == null) return text;
  const str = String(text);
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "…";
}

function mapProduct(base, opts = {}) {
  const name = truncateText(base.nombre, 100);
  const price = cleanPrice(base.precio);
  const description =
    Array.isArray(base.caracteristicas) && base.caracteristicas.length > 0
      ? base.caracteristicas[0]
      : opts.short_description || null;
  const flavor = truncateText(buildFlavor(base), 100);

  return {
    name,
    brand: "seytu",
    brand_slug: "seytu",
    price,
    currency: "COP",
    description,
    short_description: opts.short_description || null,
    presentation: base.codigo
      ? truncateText(`Código: ${base.codigo}`, 100)
      : null,
    flavor: flavor || null,
    features: base.caracteristicas || [],
    ingredients: base.ingredientes || [],
    rating: 4.5 + Math.random() * 0.5,
    review_count: Math.floor(Math.random() * 200) + 50,
    badge: Math.random() > 0.7 ? "Más Vendido" : null,
    inventory_quantity: Math.floor(Math.random() * 100) + 10,
    is_published: true,
    published_at: new Date().toISOString(),
    sku: generateProductSku(name),
    featured_image_url: `https://via.placeholder.com/640x640/8B5CF6/FFFFFF?text=${encodeURIComponent(
      name.substring(0, 20)
    )}`,
  };
}

function processProducts() {
  const products = [];
  const data = userCatalogData.catalogo_seytu_2025;

  // linea_system
  if (Array.isArray(data.linea_system)) {
    data.linea_system.forEach((group) => {
      const shortDesc = group.categoria;
      if (Array.isArray(group.productos)) {
        group.productos.forEach((p) => {
          products.push(mapProduct(p, { short_description: shortDesc }));
        });
      }
    });
  }

  // omniplus
  if (Array.isArray(data.omniplus)) {
    data.omniplus.forEach((p) => {
      products.push(mapProduct(p, { short_description: "Omniplus" }));
    });
  }

  // capilar
  if (Array.isArray(data.capilar)) {
    data.capilar.forEach((p) => {
      products.push(mapProduct(p, { short_description: "Capilar" }));
    });
  }

  // corporal
  if (Array.isArray(data.corporal)) {
    data.corporal.forEach((p) => {
      products.push(mapProduct(p, { short_description: "Corporal" }));
    });
  }

  return products;
}

async function loadSeytuSystemProducts() {
  try {
    console.log(
      "🚀 Iniciando carga de catálogo Seytu (System/Omniplus/Capilar/Corporal)..."
    );
    const products = processProducts();
    console.log(`📦 Procesados ${products.length} productos`);

    // Insertar en lotes para evitar payloads grandes
    const chunkSize = 50;
    let insertedCount = 0;

    for (let i = 0; i < products.length; i += chunkSize) {
      const chunk = products.slice(i, i + chunkSize);
      const { data, error } = await supabase
        .from("products")
        .insert(chunk)
        .select();
      if (error) {
        console.error("❌ Error insertando lote:", error.message);
      } else {
        insertedCount += data.length;
        console.log(`✅ Insertados ${insertedCount}/${products.length}`);
      }
    }

    console.log("🎉 Carga de catálogo finalizada");
  } catch (err) {
    console.error("❌ Error general:", err.message);
  }
}

// Ejecutar
loadSeytuSystemProducts();

"use client"

import { useEffect, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Loader2, ArrowLeft, Save, Home } from "lucide-react"

import { useAuth } from "@/contexts/auth-context"
import { getSupabaseClient, type DatabaseProduct } from "@/lib/supabaseClient"
import { formatCOP } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function EditProductPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { isAdmin } = useAuth()

  const getCandidateImagePaths = (p: Partial<DatabaseProduct> & { name?: any }): string[] => {
    const candidates: string[] = []

    if (p.featured_image_url) candidates.push(p.featured_image_url)

    const productName = (p.name || "").toString()
    const productNameLower = productName.toLowerCase()

    if (
      productNameLower.includes("paleta") &&
      productNameLower.includes("rosas") &&
      productNameLower.includes("marrones")
    ) {
      candidates.push("/images/Paleta Rosas-Marrones (Colección Latinas).jfif")
      candidates.push("/images/Paleta Rosas-Marrones.webp")
      candidates.push("/images/Paleta Rosas-Marrones.jfif")
      candidates.push("/images/Paleta Rosas-Marrones (Colección Latinas).jfif")
      candidates.push("/images/Paleta Rosas-Marrones.png")
    }

    if (productNameLower.includes("shampoo fortificante")) {
      candidates.push("/images/Shampoo Fortificante.png")
    }
    if (productNameLower.includes("omni plus")) {
      candidates.push("/images/OMNI PLUS.webp")
    }
    if (productNameLower.includes("powermaker")) {
      candidates.push("/images/POWERMAKER.webp")
    }
    if (
      productNameLower.includes("espuma limpiadora facial") ||
      productNameLower.includes("espuma limpiadora")
    ) {
      candidates.push("/images/Espuma Limpiadora Facial.png")
    }
    if (productNameLower.includes("crema de manos antibacterial")) {
      candidates.push("/images/Crema de Manos Antibacterial.jpg")
    }
    if (productNameLower.includes("aloe beta")) {
      candidates.push("/images/ALOE BETA.png")
    }
    if (productNameLower.includes("biocros supreme")) {
      candidates.push("/images/BIOCROS SUPREME.webp")
    }
    if (
      productNameLower.includes("máscara para pestañas") ||
      productNameLower.includes("mascara para pestañas") ||
      productNameLower.includes("mascara para pestanas")
    ) {
      candidates.push("/images/Máscara para Pestañas.jfif")
    }

    const exts = [".webp", ".jfif", ".jpg", ".jpeg", ".png"]
    exts.forEach((ext) => {
      candidates.push(`/images/${productName}${ext}`)
    })

    candidates.push("/placeholder-6lytr.png")

    return Array.from(new Set(candidates.filter(Boolean)))
  }

  const getProductImage = (p: Partial<DatabaseProduct> & { name?: any }): string => {
    return getCandidateImagePaths(p)[0] || "/placeholder-6lytr.png"
  }

  const getNextCandidateSrc = (
    p: Partial<DatabaseProduct> & { name?: any },
    currentIndex: number
  ): string | null => {
    const candidates = getCandidateImagePaths(p)
    const next = candidates[currentIndex + 1]
    return next || null
  }

  const productId = useMemo(() => {
    const raw = params?.id
    if (!raw) return null
    return String(raw)
  }, [params])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [product, setProduct] = useState<DatabaseProduct | null>(null)

  const [price, setPrice] = useState<string>("")
  const [features, setFeatures] = useState<string>("")

  useEffect(() => {
    const load = async () => {
      try {
        if (!productId) return

        setLoading(true)
        const supabase = getSupabaseClient()
        if (!supabase) {
          toast.error("Error de conexión con la base de datos")
          return
        }

        const { data, error } = await supabase
          .from("products")
          .select(
            "id,name,brand,brand_slug,price,currency,featured_image_url,inventory_quantity,is_published,features,description"
          )
          .eq("id", productId)
          .maybeSingle()

        if (error || !data) {
          console.error("Error loading product:", error)
          toast.error("No se pudo cargar el producto")
          return
        }

        setProduct(data)
        setPrice(String(data.price ?? ""))
        setFeatures((data.features || []).join("\n"))
      } catch (e) {
        console.error("Error loading product:", e)
        toast.error("No se pudo cargar el producto")
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [productId])

  const handleSave = async () => {
    try {
      if (!isAdmin) {
        toast.error("No tienes permisos para editar productos")
        return
      }
      if (!productId) return

      setSaving(true)
      const supabase = getSupabaseClient()
      if (!supabase) {
        toast.error("Error de conexión con la base de datos")
        return
      }

      const newPrice = parseFloat(price)
      if (isNaN(newPrice) || newPrice < 0) {
        toast.error("El precio debe ser un número válido mayor o igual a 0")
        return
      }

      const newFeatures = features
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean)

      const { error } = await supabase
        .from("products")
        .update({ price: newPrice, features: newFeatures })
        .eq("id", productId)

      if (error) {
        console.error("Error updating product:", error)
        toast.error(error.message || "Error al actualizar el producto")
        return
      }

      toast.success("Producto actualizado correctamente")
      router.push("/admin/productos")
    } catch (e) {
      console.error("Error saving product:", e)
      toast.error("Error al guardar el producto")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!product) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Producto no encontrado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            No se pudo cargar el producto seleccionado.
          </p>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/productos">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">
                <Home className="w-4 h-4 mr-2" />
                Inicio
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Editar producto</h1>
          <p className="text-muted-foreground">
            {product.name}
            {product.brand ? ` • ${product.brand}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/admin/productos">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Inicio
            </Link>
          </Button>
          <Button onClick={handleSave} disabled={saving || !isAdmin}>
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span className="ml-2">Guardar</span>
          </Button>
        </div>
      </div>

      {!isAdmin && (
        <Card>
          <CardContent className="py-4 text-sm text-muted-foreground">
            No tienes permisos de administrador para editar productos.
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="aspect-square w-full overflow-hidden rounded-lg bg-muted">
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement & {
                    dataset: { index?: string }
                  }
                  const currentIndex = Number(target.dataset.index || 0)
                  const nextSrc = getNextCandidateSrc(product, currentIndex)
                  if (nextSrc) {
                    target.dataset.index = String(currentIndex + 1)
                    target.src = nextSrc
                  } else {
                    target.src = "/placeholder-6lytr.png"
                  }
                }}
              />
            </div>
            <div className="mt-4 text-sm text-muted-foreground">
              <div>
                <span className="font-medium text-foreground">Precio actual:</span>{" "}
                {formatCOP(product.price)}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Información editable</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="price">Precio</Label>
              <Input
                id="price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                min="0"
                step="0.01"
                disabled={saving || !isAdmin}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="features">Características (una por línea)</Label>
              <Textarea
                id="features"
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                disabled={saving || !isAdmin}
              />
            </div>

            <div className="text-xs text-muted-foreground">
              Cambios guardan en el producto y luego vuelves a la lista.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

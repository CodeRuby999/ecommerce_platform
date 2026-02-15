"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Search, Edit, Save, X, Loader2, Home } from "lucide-react"
import { getSupabaseClient, type DatabaseProduct } from "@/lib/supabaseClient"
import { formatCOP } from "@/lib/utils"
import { toast } from "sonner"
import { useAuth } from "@/contexts/auth-context"
import Link from "next/link"

export default function ProductsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [products, setProducts] = useState<DatabaseProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editPrice, setEditPrice] = useState<string>("")
  const [editFeatures, setEditFeatures] = useState<string>("")
  const [saving, setSaving] = useState(false)
  const { isAdmin } = useAuth()

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const supabase = getSupabaseClient()
      if (!supabase) {
        toast.error("Error de conexión con la base de datos")
        return
      }

      const { data, error } = await supabase
        .from("products")
        .select("id,name,brand,price,currency,featured_image_url,inventory_quantity,is_published,features")
        .order("name", { ascending: true })

      if (error) {
        console.error("Error loading products:", error)
        toast.error("Error al cargar productos")
        return
      }

      setProducts(data || [])
    } catch (error) {
      console.error("Error loading products:", error)
      toast.error("Error al cargar productos")
    } finally {
      setLoading(false)
    }
  }

  const handleEditPrice = (product: DatabaseProduct) => {
    if (!isAdmin) {
      toast.error("No tienes permisos para editar productos")
      return
    }
    setEditingId(product.id)
    setEditPrice(product.price.toString())
    setEditFeatures((product.features || []).join("\n"))
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditPrice("")
    setEditFeatures("")
  }

  const handleSavePrice = async (productId: string) => {
    try {
      if (!isAdmin) {
        toast.error("No tienes permisos para editar productos")
        return
      }
      setSaving(true)
      const supabase = getSupabaseClient()
      if (!supabase) {
        toast.error("Error de conexión con la base de datos")
        return
      }

      const newPrice = parseFloat(editPrice)
      if (isNaN(newPrice) || newPrice < 0) {
        toast.error("El precio debe ser un número válido mayor o igual a 0")
        return
      }

      const newFeatures = editFeatures
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean)

      const { error } = await supabase
        .from("products")
        .update({ price: newPrice, features: newFeatures })
        .eq("id", productId)

      if (error) {
        console.error("Error updating price:", error)
        toast.error(error.message || "Error al actualizar el precio")
        return
      }

      toast.success("Producto actualizado correctamente")
      setEditingId(null)
      setEditPrice("")
      setEditFeatures("")
      loadProducts() // Recargar productos para mostrar el nuevo precio
    } catch (error) {
      console.error("Error saving price:", error)
      toast.error("Error al guardar el precio")
    } finally {
      setSaving(false)
    }
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestión de Productos</h1>
          <p className="text-muted-foreground">Modifica los precios y características del catálogo</p>
        </div>

        <Button variant="outline" asChild>
          <Link href="/">
            <Home className="w-4 h-4 mr-2" />
            Inicio
          </Link>
        </Button>
      </div>

      {!isAdmin && (
        <Card>
          <CardContent className="py-4 text-sm text-muted-foreground">
            No tienes permisos de administrador para editar productos.
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center space-x-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Buscar productos por nombre o marca..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Badge variant="secondary">
              {filteredProducts.length} producto{filteredProducts.length !== 1 ? "s" : ""}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No se encontraron productos
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-4 flex-1">
                    {product.featured_image_url && (
                      <img
                        src={product.featured_image_url}
                        alt={product.name}
                        className="w-16 h-16 rounded-lg object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/placeholder.svg?height=64&width=64"
                        }}
                      />
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium">{product.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {product.brand || "Sin marca"}
                        {product.inventory_quantity !== null && (
                          <span className="ml-2">• Stock: {product.inventory_quantity}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    {editingId === product.id ? (
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          placeholder="Nuevo precio"
                          className="w-32"
                          min="0"
                          step="0.01"
                          disabled={saving}
                        />
                        <Textarea
                          value={editFeatures}
                          onChange={(e) => setEditFeatures(e.target.value)}
                          placeholder="Características (una por línea)"
                          className="w-64"
                          disabled={saving}
                        />
                        <span className="text-sm text-muted-foreground">
                          {product.currency || "COP"}
                        </span>
                        <Button
                          size="sm"
                          onClick={() => handleSavePrice(product.id)}
                          disabled={saving}
                        >
                          {saving ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Save className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelEdit}
                          disabled={saving}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="text-right">
                          <p className="font-medium text-lg">
                            {formatCOP(product.price)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {product.currency || "COP"}
                          </p>
                        </div>
                        <Badge
                          variant={product.is_published ? "default" : "secondary"}
                        >
                          {product.is_published ? "Publicado" : "Oculto"}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditPrice(product)}
                          disabled={!isAdmin}
                        >
                          <Edit className="w-4 h-4" />
                          <span className="ml-2">Editar</span>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

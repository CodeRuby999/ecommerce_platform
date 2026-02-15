"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { Star, ThumbsUp, ThumbsDown, Edit, Trash2 } from "lucide-react"
import { getSupabaseClient } from "@/lib/supabaseClient"

interface ProductReviewsProps {
  productId: number
  rating: number
  reviewCount: number
}

interface Review {
  id: number
  user_name: string
  user_email: string
  rating: number
  title: string
  content: string
  created_at: string
  helpful_count: number
  verified: boolean
}

// Rating distribution calculation
const calculateRatingDistribution = (reviews: Review[]) => {
  const distribution = [0, 0, 0, 0, 0]; // 1-5 stars
  reviews.forEach(review => {
    distribution[review.rating - 1]++;
  });
  
  return distribution.map((count, index) => ({
    stars: index + 1,
    count,
    percentage: reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0
  }));
}

export function ProductReviews({ productId, rating, reviewCount }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showWriteReview, setShowWriteReview] = useState(false)
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: "",
    content: "",
    user_name: "",
    user_email: ""
  })
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [editForm, setEditForm] = useState({
    rating: 5,
    title: "",
    content: ""
  })

  // Load reviews from database
  useEffect(() => {
    const loadReviews = async () => {
      try {
        const supabase = getSupabaseClient()
        if (!supabase) return

        const { data, error } = await supabase
          .from('product_reviews')
          .select('*')
          .eq('product_id', productId)
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error loading reviews:', error)
        } else {
          setReviews(data || [])
        }
      } catch (error) {
        console.error('Error loading reviews:', error)
      } finally {
        setLoading(false)
      }
    }

    loadReviews()
  }, [productId])

  const handleSubmitReview = async () => {
    if (!newReview.title || !newReview.content || !newReview.user_name || !newReview.user_email) {
      alert('Por favor completa todos los campos')
      return
    }

    try {
      const supabase = getSupabaseClient()
      if (!supabase) return

      const { data, error } = await supabase
        .from('product_reviews')
        .insert({
          product_id: productId,
          user_name: newReview.user_name,
          user_email: newReview.user_email,
          rating: newReview.rating,
          title: newReview.title,
          content: newReview.content,
          helpful_count: 0,
          verified: false
        })

      if (error) {
        console.error('Error submitting review:', error)
        alert('Error al enviar la reseña')
      } else {
        // Reload reviews
        const { data: updatedReviews } = await supabase
          .from('product_reviews')
          .select('*')
          .eq('product_id', productId)
          .order('created_at', { ascending: false })
        
        setReviews(updatedReviews || [])
        setNewReview({
          rating: 5,
          title: "",
          content: "",
          user_name: "",
          user_email: ""
        })
        setShowWriteReview(false)
        alert('Reseña enviada exitosamente')
      }
    } catch (error) {
      console.error('Error submitting review:', error)
      alert('Error al enviar la reseña')
    }
  }

  const handleEditReview = (review: Review) => {
    setEditingReview(review)
    setEditForm({
      rating: review.rating,
      title: review.title,
      content: review.content
    })
  }

  const handleUpdateReview = async () => {
    if (!editingReview) return

    try {
      const supabase = getSupabaseClient()
      if (!supabase) return

      const { error } = await supabase
        .from('product_reviews')
        .update({
          rating: editForm.rating,
          title: editForm.title,
          content: editForm.content,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingReview.id)

      if (error) {
        console.error('Error updating review:', error)
        alert('Error al actualizar la reseña')
      } else {
        // Reload reviews
        const { data: updatedReviews } = await supabase
          .from('product_reviews')
          .select('*')
          .eq('product_id', productId)
          .order('created_at', { ascending: false })
        
        setReviews(updatedReviews || [])
        setEditingReview(null)
        setEditForm({ rating: 5, title: "", content: "" })
        alert('Reseña actualizada exitosamente')
      }
    } catch (error) {
      console.error('Error updating review:', error)
      alert('Error al actualizar la reseña')
    }
  }

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta reseña?')) return

    try {
      const supabase = getSupabaseClient()
      if (!supabase) {
        alert('Error de conexión con la base de datos')
        return
      }

      console.log('Intentando eliminar reseña con ID:', reviewId)

      const { error, count } = await supabase
        .from('product_reviews')
        .delete({ count: 'exact' })
        .eq('id', reviewId)

      console.log('Resultado de eliminación:', { error, count })

      if (error) {
        console.error('Error deleting review:', error)
        alert(`Error al eliminar la reseña: ${error.message}`)
        return
      }

      if (count === 0) {
        alert('No se encontró la reseña para eliminar')
        return
      }

      // Actualizar la lista local inmediatamente
      setReviews(prevReviews => prevReviews.filter(review => review.id !== reviewId))
      
      // También recargar desde la base de datos para asegurar consistencia
      const { data: updatedReviews } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false })
      
      setReviews(updatedReviews || [])
      alert('Reseña eliminada exitosamente')
      
    } catch (error) {
      console.error('Error deleting review:', error)
      alert(`Error al eliminar la reseña: ${error}`)
    }
  }

  const ratingDistribution = calculateRatingDistribution(reviews)
  
  // Calculate real average rating from reviews
  const realAverageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : "0.0"
  
  const realReviewCount = reviews.length

  return (
    <section className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Reseñas de Clientes</h2>
        <Button onClick={() => setShowWriteReview(!showWriteReview)}>
          {showWriteReview ? "Cancelar" : "Escribir Reseña"}
        </Button>
      </div>

      {/* Rating Summary */}
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Valoración General</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-4xl font-bold">{realAverageRating}</div>
              <div>
                <div className="flex items-center mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(parseFloat(realAverageRating)) ? "text-yellow-400 fill-current" : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">Basado en {realReviewCount} reseñas</p>
              </div>
            </div>

            <div className="space-y-2">
              {ratingDistribution.map((item) => (
                <div key={item.stars} className="flex items-center gap-3">
                  <span className="text-sm w-8">{item.stars}★</span>
                  <Progress value={item.percentage} className="flex-1" />
                  <span className="text-sm text-muted-foreground w-12">{item.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Write Review Form */}
        {showWriteReview && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Escribir Reseña</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Nombre</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-border rounded-lg"
                    placeholder="Tu nombre"
                    value={newReview.user_name}
                    onChange={(e) => setNewReview({ ...newReview, user_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Email</label>
                  <input
                    type="email"
                    className="w-full px-3 py-2 border border-border rounded-lg"
                    placeholder="tu@email.com"
                    value={newReview.user_email}
                    onChange={(e) => setNewReview({ ...newReview, user_email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Valoración</label>
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <button key={i} onClick={() => setNewReview({ ...newReview, rating: i + 1 })}>
                      <Star
                        className={`w-6 h-6 ${
                          i < newReview.rating ? "text-yellow-400 fill-current" : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Título</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-border rounded-lg"
                  placeholder="Resumen de tu experiencia"
                  value={newReview.title}
                  onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Reseña</label>
                <Textarea
                  placeholder="Comparte tu experiencia con este producto..."
                  value={newReview.content}
                  onChange={(e) => setNewReview({ ...newReview, content: e.target.value })}
                  rows={4}
                />
              </div>

              <Button className="w-full" onClick={handleSubmitReview}>
                Publicar Reseña
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Review Form */}
      {editingReview && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Editar Reseña</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Valoración</label>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <button key={i} onClick={() => setEditForm({ ...editForm, rating: i + 1 })}>
                    <Star
                      className={`w-6 h-6 ${
                        i < editForm.rating ? "text-yellow-400 fill-current" : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Título</label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-border rounded-lg"
                placeholder="Resumen de tu experiencia"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Reseña</label>
              <Textarea
                placeholder="Comparte tu experiencia con este producto..."
                value={editForm.content}
                onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                rows={4}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleUpdateReview} className="flex-1">
                Actualizar Reseña
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setEditingReview(null)
                  setEditForm({ rating: 5, title: "", content: "" })
                }}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold">Todas las Reseñas</h3>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Cargando reseñas...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No hay reseñas aún. ¡Sé el primero en dejar una!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarFallback>{review.user_name.charAt(0).toUpperCase()}</AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{review.user_name}</span>
                        {review.verified && (
                          <Badge variant="secondary" className="text-xs">
                            Compra verificada
                          </Badge>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? "text-yellow-400 fill-current" : "text-muted-foreground"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.created_at).toLocaleDateString("es-ES")}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">{review.title}</h4>
                        <p className="text-muted-foreground text-sm leading-relaxed">{review.content}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-muted-foreground">¿Te ha sido útil?</span>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" className="text-xs">
                              <ThumbsUp className="w-3 h-3 mr-1" />
                              Sí ({review.helpful_count})
                            </Button>
                          </div>
                        </div>
                        
                        {/* Botones de editar y eliminar */}
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleEditReview(review)}
                            className="text-primary hover:text-primary/80"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Editar
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDeleteReview(review.id)}
                            className="text-red-500 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Eliminar
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

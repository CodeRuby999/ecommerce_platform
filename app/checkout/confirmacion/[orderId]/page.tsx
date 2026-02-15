"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, Package, Truck, Mail, Download, ArrowRight } from "lucide-react"
import { useCart } from "@/contexts/cart-context"

interface OrderConfirmationProps {
  params: {
    orderId: string
  }
}

export default function OrderConfirmationPage({ params }: OrderConfirmationProps) {
  const { state, clearCart } = useCart()

  // Clear cart on successful order
  useEffect(() => {
    clearCart()
  }, [clearCart])

  const estimatedDelivery = new Date()
  estimatedDelivery.setDate(estimatedDelivery.getDate() + 3)

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">¡Pedido Confirmado!</h1>
            <p className="text-muted-foreground">
              Gracias por tu compra. Hemos recibido tu pedido y lo estamos procesando.
            </p>
          </div>

          {/* Order Details */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold mb-1">Pedido #{params.orderId}</h2>
                  <p className="text-sm text-muted-foreground">
                    Realizado el{" "}
                    {new Date().toLocaleDateString("es-ES", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Confirmado
                </Badge>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-6">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Package className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <h3 className="font-medium mb-1">Procesando</h3>
                  <p className="text-xs text-muted-foreground">Preparando tu pedido</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Truck className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <h3 className="font-medium mb-1">En Camino</h3>
                  <p className="text-xs text-muted-foreground">1-2 días laborables</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <h3 className="font-medium mb-1">Entregado</h3>
                  <p className="text-xs text-muted-foreground">Est. {estimatedDelivery.toLocaleDateString("es-ES")}</p>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Order Summary */}
              <div className="space-y-4">
                <h3 className="font-semibold">Resumen del Pedido</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>€{(state.total - state.shipping + state.discount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Envío</span>
                    <span>{state.shipping === 0 ? "GRATIS" : `€${state.shipping.toFixed(2)}`}</span>
                  </div>
                  {state.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Descuento</span>
                      <span>-€{state.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>€{state.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">¿Qué sigue?</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Confirmación por Email</h4>
                    <p className="text-sm text-muted-foreground">
                      Te hemos enviado un email de confirmación con todos los detalles de tu pedido.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Package className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Preparación del Pedido</h4>
                    <p className="text-sm text-muted-foreground">
                      Nuestro equipo está preparando tu pedido para el envío.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Truck className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium">Seguimiento del Envío</h4>
                    <p className="text-sm text-muted-foreground">
                      Recibirás un código de seguimiento cuando tu pedido sea enviado.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="outline" className="flex-1 bg-transparent" asChild>
              <Link href="/cuenta/pedidos">
                <Package className="w-4 h-4 mr-2" />
                Ver Mis Pedidos
              </Link>
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent">
              <Download className="w-4 h-4 mr-2" />
              Descargar Factura
            </Button>
            <Button className="flex-1" asChild>
              <Link href="/productos">
                Seguir Comprando
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          {/* Support */}
          <div className="text-center mt-8 p-6 bg-muted/50 rounded-lg">
            <h3 className="font-semibold mb-2">¿Necesitas Ayuda?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Nuestro equipo de atención al cliente está aquí para ayudarte.
            </p>
            <div className="flex justify-center gap-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/ayuda">Centro de Ayuda</Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/contacto">Contactar Soporte</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

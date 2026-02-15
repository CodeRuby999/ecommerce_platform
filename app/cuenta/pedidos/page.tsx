import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Download } from "lucide-react"

const orders = [
  {
    id: "#12345",
    date: "15 Dic 2024",
    status: "Entregado",
    total: "€89.99",
    items: 3,
    products: [
      { name: "iPhone 15 Pro", image: "/placeholder.svg?height=60&width=60", price: "€1,199.00" },
      { name: "AirPods Pro", image: "/placeholder.svg?height=60&width=60", price: "€279.00" },
    ],
  },
  {
    id: "#12344",
    date: "10 Dic 2024",
    status: "En tránsito",
    total: "€156.50",
    items: 2,
    products: [{ name: "MacBook Air M2", image: "/placeholder.svg?height=60&width=60", price: "€1,499.00" }],
  },
  {
    id: "#12343",
    date: "5 Dic 2024",
    status: "Procesando",
    total: "€45.00",
    items: 1,
    products: [{ name: "Magic Mouse", image: "/placeholder.svg?height=60&width=60", price: "€89.00" }],
  },
]

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mis Pedidos</h1>
        <p className="text-muted-foreground">Historial completo de tus compras</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{order.id}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Pedido realizado el {order.date} • {order.items} artículos
                  </p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={
                      order.status === "Entregado"
                        ? "default"
                        : order.status === "En tránsito"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {order.status}
                  </Badge>
                  <p className="text-lg font-bold mt-1">{order.total}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {order.products.map((product, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <img
                        src={product.image || "/placeholder.svg"}
                        alt={product.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-sm">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.price}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex space-x-2 pt-4 border-t">
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-2" />
                    Ver Detalles
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Descargar Factura
                  </Button>
                  {order.status === "Entregado" && (
                    <Button variant="outline" size="sm">
                      Comprar de Nuevo
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

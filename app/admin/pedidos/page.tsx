import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Eye, Download } from "lucide-react"

const orders = [
  {
    id: "#12345",
    customer: "Juan Pérez",
    email: "juan@ejemplo.com",
    date: "15 Dic 2024",
    status: "Completado",
    total: "€89.99",
    items: 3,
  },
  {
    id: "#12344",
    customer: "María García",
    email: "maria@ejemplo.com",
    date: "14 Dic 2024",
    status: "Procesando",
    total: "€156.50",
    items: 2,
  },
  {
    id: "#12343",
    customer: "Carlos López",
    email: "carlos@ejemplo.com",
    date: "13 Dic 2024",
    status: "Enviado",
    total: "€45.00",
    items: 1,
  },
]

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pedidos</h1>
        <p className="text-muted-foreground">Gestiona todos los pedidos</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Pedidos</CardTitle>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Buscar pedidos..." className="pl-10 w-64" />
              </div>
              <Select>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="pending">Pendiente</SelectItem>
                  <SelectItem value="processing">Procesando</SelectItem>
                  <SelectItem value="shipped">Enviado</SelectItem>
                  <SelectItem value="completed">Completado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium">{order.id}</p>
                    <p className="text-sm text-muted-foreground">{order.date}</p>
                  </div>
                  <div>
                    <p className="font-medium">{order.customer}</p>
                    <p className="text-sm text-muted-foreground">{order.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Artículos</p>
                    <p className="font-medium">{order.items}</p>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="font-medium">{order.total}</p>
                  </div>

                  <Badge
                    variant={
                      order.status === "Completado"
                        ? "default"
                        : order.status === "Procesando"
                          ? "secondary"
                          : order.status === "Enviado"
                            ? "outline"
                            : "destructive"
                    }
                  >
                    {order.status}
                  </Badge>

                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

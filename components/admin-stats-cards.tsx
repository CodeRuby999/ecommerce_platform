import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Package, Users, ShoppingCart, Euro } from "lucide-react"

const stats = [
  {
    title: "Ventas Totales",
    value: "€24,567",
    change: "+12.5%",
    trend: "up",
    icon: Euro,
  },
  {
    title: "Pedidos",
    value: "1,234",
    change: "+8.2%",
    trend: "up",
    icon: ShoppingCart,
  },
  {
    title: "Productos",
    value: "456",
    change: "+3.1%",
    trend: "up",
    icon: Package,
  },
  {
    title: "Usuarios",
    value: "2,890",
    change: "-2.4%",
    trend: "down",
    icon: Users,
  },
]

export function AdminStatsCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        const TrendIcon = stat.trend === "up" ? TrendingUp : TrendingDown

        return (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <TrendIcon className={`w-4 h-4 ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`} />
                    <span className={`text-sm ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <Icon className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

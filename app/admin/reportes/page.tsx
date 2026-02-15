import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AdminCharts } from "@/components/admin-charts"
import { Download } from "lucide-react"

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Reportes</h1>
          <p className="text-muted-foreground">Analiza el rendimiento de tu tienda</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select defaultValue="30days">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Últimos 7 días</SelectItem>
              <SelectItem value="30days">Últimos 30 días</SelectItem>
              <SelectItem value="90days">Últimos 90 días</SelectItem>
              <SelectItem value="1year">Último año</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      <AdminCharts />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Métricas Clave</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-muted-foreground">Tasa de Conversión</span>
                <span className="font-bold text-green-600">3.2%</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-muted-foreground">Valor Promedio del Pedido</span>
                <span className="font-bold">€87.45</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-muted-foreground">Tasa de Abandono del Carrito</span>
                <span className="font-bold text-red-600">68.5%</span>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <span className="text-muted-foreground">Tiempo Promedio en Sitio</span>
                <span className="font-bold">4m 32s</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Países con Más Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { country: "España", sales: "€15,234", percentage: 45 },
                { country: "Francia", sales: "€8,567", percentage: 25 },
                { country: "Italia", sales: "€6,789", percentage: 20 },
                { country: "Portugal", sales: "€3,456", percentage: 10 },
              ].map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{item.country}</span>
                    <span className="text-muted-foreground">{item.sales}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: `${item.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Search, Eye, Mail, Ban } from "lucide-react"

const users = [
  {
    id: 1,
    name: "Juan Pérez",
    email: "juan@ejemplo.com",
    avatar: "/placeholder.svg?height=40&width=40",
    joinDate: "15 Ene 2024",
    orders: 12,
    spent: "€1,234.56",
    status: "Activo",
  },
  {
    id: 2,
    name: "María García",
    email: "maria@ejemplo.com",
    avatar: "/placeholder.svg?height=40&width=40",
    joinDate: "22 Feb 2024",
    orders: 8,
    spent: "€892.30",
    status: "Activo",
  },
  {
    id: 3,
    name: "Carlos López",
    email: "carlos@ejemplo.com",
    avatar: "/placeholder.svg?height=40&width=40",
    joinDate: "10 Mar 2024",
    orders: 3,
    spent: "€156.78",
    status: "Inactivo",
  },
]

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Usuarios</h1>
        <p className="text-muted-foreground">Gestiona los usuarios registrados</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Lista de Usuarios</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input placeholder="Buscar usuarios..." className="pl-10 w-64" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-4">
                  <Avatar>
                    <AvatarImage src={user.avatar || "/placeholder.svg"} />
                    <AvatarFallback>
                      {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Registro</p>
                    <p className="font-medium">{user.joinDate}</p>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Pedidos</p>
                    <p className="font-medium">{user.orders}</p>
                  </div>

                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Gastado</p>
                    <p className="font-medium">{user.spent}</p>
                  </div>

                  <Badge variant={user.status === "Activo" ? "default" : "secondary"}>{user.status}</Badge>

                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Mail className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600">
                      <Ban className="w-4 h-4" />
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

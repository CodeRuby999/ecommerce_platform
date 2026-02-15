"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2 } from "lucide-react"

const addresses = [
  {
    id: 1,
    name: "Casa",
    fullName: "Juan Pérez García",
    street: "Calle Mayor, 123",
    city: "Madrid",
    postalCode: "28001",
    country: "España",
    phone: "+34 666 777 888",
    isDefault: true,
  },
  {
    id: 2,
    name: "Oficina",
    fullName: "Juan Pérez García",
    street: "Avenida de la Castellana, 456",
    city: "Madrid",
    postalCode: "28046",
    country: "España",
    phone: "+34 666 777 888",
    isDefault: false,
  },
]

export default function AddressesPage() {
  const [isAdding, setIsAdding] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mis Direcciones</h1>
          <p className="text-muted-foreground">Gestiona tus direcciones de envío</p>
        </div>
        <Button onClick={() => setIsAdding(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Nueva Dirección
        </Button>
      </div>

      {isAdding && (
        <Card>
          <CardHeader>
            <CardTitle>Nueva Dirección</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="addressName">Nombre de la Dirección</Label>
                <Input id="addressName" placeholder="Casa, Oficina, etc." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fullName">Nombre Completo</Label>
                <Input id="fullName" placeholder="Juan Pérez García" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="street">Dirección</Label>
                <Input id="street" placeholder="Calle, número, piso, puerta" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Ciudad</Label>
                <Input id="city" placeholder="Madrid" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Código Postal</Label>
                <Input id="postalCode" placeholder="28001" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">País</Label>
                <Input id="country" placeholder="España" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input id="phone" placeholder="+34 666 777 888" />
              </div>
            </div>
            <div className="flex space-x-2">
              <Button>Guardar Dirección</Button>
              <Button variant="outline" onClick={() => setIsAdding(false)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addresses.map((address) => (
          <Card key={address.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{address.name}</CardTitle>
                <div className="flex items-center space-x-2">
                  {address.isDefault && <Badge variant="secondary">Por Defecto</Badge>}
                  <Button variant="ghost" size="sm">
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p className="font-medium">{address.fullName}</p>
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.postalCode}
                </p>
                <p>{address.country}</p>
                <p className="text-muted-foreground">{address.phone}</p>
              </div>
              {!address.isDefault && (
                <Button variant="outline" size="sm" className="mt-4 bg-transparent">
                  Establecer como Predeterminada
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

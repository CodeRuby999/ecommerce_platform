"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCurrency } from "@/contexts/currency-context"

export default function SettingsPage() {
  const [language, setLanguage] = useState("es")
  const { currency, setCurrency } = useCurrency()
  const [isSaved, setIsSaved] = useState(false)

  const handleSave = () => {
    // Simular guardado de configuración
    localStorage.setItem('userLanguage', language)
    setCurrency(currency) // Esto ya guarda automáticamente en el contexto
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 3000)
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Configuración</h1>
        <p className="text-muted-foreground">Personaliza tu experiencia</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Preferencias</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Idioma</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {language === "es" && "El idioma se ha cambiado a Español"}
              {language === "en" && "Language has been changed to English"}
              {language === "fr" && "La langue a été changée en Français"}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Moneda</Label>
            <Select value={currency} onValueChange={(value) => setCurrency(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eur">EUR (€)</SelectItem>
                <SelectItem value="usd">USD ($)</SelectItem>
                <SelectItem value="cop">COP ($)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              {currency === "eur" && "Moneda cambiada a Euro (€)"}
              {currency === "usd" && "Currency changed to US Dollar ($)"}
              {currency === "cop" && "Moneda cambiada a Peso Colombiano ($)"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Privacidad y Seguridad</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full justify-start bg-transparent">
            Descargar mis Datos
          </Button>
          <Button variant="outline" className="w-full justify-start bg-transparent">
            Eliminar mi Cuenta
          </Button>
          <Button variant="outline" className="w-full justify-start bg-transparent">
            Ver Política de Privacidad
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className={isSaved ? "bg-green-600 hover:bg-green-700" : ""}>
          {isSaved ? "✓ Configuración Guardada" : "Guardar Configuración"}
        </Button>
      </div>
    </div>
  )
}

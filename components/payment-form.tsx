"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { CreditCard, Smartphone, Building, Shield, Lock } from "lucide-react"

interface PaymentFormProps {
  data: any
  onComplete: (data: any) => void
  onBack: () => void
}

const paymentMethods = [
  {
    id: "card",
    name: "Tarjeta de Crédito/Débito",
    description: "Visa, Mastercard, American Express",
    icon: CreditCard,
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Paga con tu cuenta de PayPal",
    icon: Smartphone,
  },
  {
    id: "transfer",
    name: "Transferencia Bancaria",
    description: "Pago por transferencia bancaria",
    icon: Building,
  },
]

export function PaymentForm({ data, onComplete, onBack }: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState(data.payment.method)
  const [paymentData, setPaymentData] = useState(data.payment)
  const [billingData, setBillingData] = useState(data.billing)
  const [sameAsShipping, setSameAsShipping] = useState(data.billing.sameAsShipping)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (paymentMethod === "card") {
      if (!paymentData.cardNumber) newErrors.cardNumber = "Número de tarjeta requerido"
      if (!paymentData.expiryDate) newErrors.expiryDate = "Fecha de vencimiento requerida"
      if (!paymentData.cvv) newErrors.cvv = "CVV requerido"
      if (!paymentData.cardName) newErrors.cardName = "Nombre en la tarjeta requerido"
    }

    if (!sameAsShipping) {
      if (!billingData.firstName) newErrors.billingFirstName = "Nombre requerido"
      if (!billingData.lastName) newErrors.billingLastName = "Apellidos requeridos"
      if (!billingData.address) newErrors.billingAddress = "Dirección requerida"
      if (!billingData.city) newErrors.billingCity = "Ciudad requerida"
      if (!billingData.postalCode) newErrors.billingPostalCode = "Código postal requerido"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onComplete({
        payment: { ...paymentData, method: paymentMethod },
        billing: { ...billingData, sameAsShipping },
      })
    }
  }

  const updatePaymentData = (field: string, value: string) => {
    setPaymentData({ ...paymentData, [field]: value })
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
  }

  const updateBillingData = (field: string, value: string) => {
    setBillingData({ ...billingData, [field]: value })
    if (errors[`billing${field.charAt(0).toUpperCase() + field.slice(1)}`]) {
      setErrors({ ...errors, [`billing${field.charAt(0).toUpperCase() + field.slice(1)}`]: "" })
    }
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ""
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(" ")
    } else {
      return v
    }
  }

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
    if (v.length >= 2) {
      return v.substring(0, 2) + "/" + v.substring(2, 4)
    }
    return v
  }

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Método de Pago
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="flex items-center space-x-3 p-4 border border-border rounded-lg">
                <RadioGroupItem value={method.id} id={method.id} />
                <div className="flex items-center space-x-3 flex-1">
                  <method.icon className="w-5 h-5 text-primary" />
                  <div>
                    <Label htmlFor={method.id} className="font-medium cursor-pointer">
                      {method.name}
                    </Label>
                    <p className="text-sm text-muted-foreground">{method.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Payment Details */}
      {paymentMethod === "card" && (
        <Card>
          <CardHeader>
            <CardTitle>Detalles de la Tarjeta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cardNumber">Número de Tarjeta *</Label>
              <Input
                id="cardNumber"
                value={paymentData.cardNumber}
                onChange={(e) => updatePaymentData("cardNumber", formatCardNumber(e.target.value))}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className={errors.cardNumber ? "border-destructive" : ""}
              />
              {errors.cardNumber && <p className="text-sm text-destructive">{errors.cardNumber}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Fecha de Vencimiento *</Label>
                <Input
                  id="expiryDate"
                  value={paymentData.expiryDate}
                  onChange={(e) => updatePaymentData("expiryDate", formatExpiryDate(e.target.value))}
                  placeholder="MM/AA"
                  maxLength={5}
                  className={errors.expiryDate ? "border-destructive" : ""}
                />
                {errors.expiryDate && <p className="text-sm text-destructive">{errors.expiryDate}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="cvv">CVV *</Label>
                <Input
                  id="cvv"
                  value={paymentData.cvv}
                  onChange={(e) => updatePaymentData("cvv", e.target.value.replace(/\D/g, ""))}
                  placeholder="123"
                  maxLength={4}
                  className={errors.cvv ? "border-destructive" : ""}
                />
                {errors.cvv && <p className="text-sm text-destructive">{errors.cvv}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cardName">Nombre en la Tarjeta *</Label>
              <Input
                id="cardName"
                value={paymentData.cardName}
                onChange={(e) => updatePaymentData("cardName", e.target.value)}
                placeholder="Como aparece en la tarjeta"
                className={errors.cardName ? "border-destructive" : ""}
              />
              {errors.cardName && <p className="text-sm text-destructive">{errors.cardName}</p>}
            </div>

            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
              <Shield className="w-5 h-5 text-green-600" />
              <div className="text-sm">
                <p className="font-medium">Pago 100% Seguro</p>
                <p className="text-muted-foreground">Tus datos están protegidos con encriptación SSL</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {paymentMethod === "paypal" && (
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="font-semibold mb-2">Pagar con PayPal</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Serás redirigido a PayPal para completar tu pago de forma segura
            </p>
            <Button className="bg-blue-600 hover:bg-blue-700">Continuar con PayPal</Button>
          </CardContent>
        </Card>
      )}

      {paymentMethod === "transfer" && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-primary" />
                <h3 className="font-semibold">Transferencia Bancaria</h3>
              </div>
              <div className="bg-muted/50 p-4 rounded-lg space-y-2 text-sm">
                <p>
                  <strong>Banco:</strong> Banco Ejemplo
                </p>
                <p>
                  <strong>IBAN:</strong> ES12 3456 7890 1234 5678 9012
                </p>
                <p>
                  <strong>Concepto:</strong> Pedido TiendaModerna
                </p>
              </div>
              <p className="text-sm text-muted-foreground">
                Tu pedido se procesará una vez recibamos la transferencia (1-3 días laborables)
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Address */}
      <Card>
        <CardHeader>
          <CardTitle>Dirección de Facturación</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="sameAsShipping"
              checked={sameAsShipping}
              onCheckedChange={(checked) => setSameAsShipping(checked as boolean)}
            />
            <Label htmlFor="sameAsShipping" className="text-sm">
              Usar la misma dirección de envío
            </Label>
          </div>

          {!sameAsShipping && (
            <div className="space-y-4 pt-4 border-t border-border">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billingFirstName">Nombre *</Label>
                  <Input
                    id="billingFirstName"
                    value={billingData.firstName}
                    onChange={(e) => updateBillingData("firstName", e.target.value)}
                    className={errors.billingFirstName ? "border-destructive" : ""}
                  />
                  {errors.billingFirstName && <p className="text-sm text-destructive">{errors.billingFirstName}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingLastName">Apellidos *</Label>
                  <Input
                    id="billingLastName"
                    value={billingData.lastName}
                    onChange={(e) => updateBillingData("lastName", e.target.value)}
                    className={errors.billingLastName ? "border-destructive" : ""}
                  />
                  {errors.billingLastName && <p className="text-sm text-destructive">{errors.billingLastName}</p>}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="billingAddress">Dirección *</Label>
                <Input
                  id="billingAddress"
                  value={billingData.address}
                  onChange={(e) => updateBillingData("address", e.target.value)}
                  className={errors.billingAddress ? "border-destructive" : ""}
                />
                {errors.billingAddress && <p className="text-sm text-destructive">{errors.billingAddress}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="billingCity">Ciudad *</Label>
                  <Input
                    id="billingCity"
                    value={billingData.city}
                    onChange={(e) => updateBillingData("city", e.target.value)}
                    className={errors.billingCity ? "border-destructive" : ""}
                  />
                  {errors.billingCity && <p className="text-sm text-destructive">{errors.billingCity}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingPostalCode">Código Postal *</Label>
                  <Input
                    id="billingPostalCode"
                    value={billingData.postalCode}
                    onChange={(e) => updateBillingData("postalCode", e.target.value)}
                    className={errors.billingPostalCode ? "border-destructive" : ""}
                  />
                  {errors.billingPostalCode && <p className="text-sm text-destructive">{errors.billingPostalCode}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="billingCountry">País</Label>
                  <Input id="billingCountry" value={billingData.country} readOnly className="bg-muted" />
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Volver
        </Button>
        <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
          Finalizar Pedido
        </Button>
      </div>
    </div>
  )
}

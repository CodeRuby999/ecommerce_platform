"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import Link from "next/link"
import { toast } from "sonner"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  
  // Estados para el formulario de registro
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [phone, setPhone] = useState("")
  
  const { login, register, user, isAdmin, isLoading: authLoading } = useAuth()
  const router = useRouter()

  // Redirigir cuando el usuario esté autenticado
  useEffect(() => {
    if (!authLoading && user) {
      router.push('/')
    }
  }, [user, isAdmin, authLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const success = await login(email, password)
      if (!success) {
        setError("Credenciales incorrectas. Verifica tu email y contraseña.")
      } else {
        toast.success("Sesión iniciada correctamente")
        router.push('/')
      }
      // La redirección se manejará automáticamente por el useEffect cuando user se actualice
    } catch (err) {
      setError("Error al iniciar sesión. Intenta nuevamente.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // Validaciones básicas
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden")
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres")
      setIsLoading(false)
      return
    }

    if (!firstName.trim() || !lastName.trim()) {
      setError("El nombre y apellido son requeridos")
      setIsLoading(false)
      return
    }

    try {
      const result = await register(email, password, firstName, lastName, phone)
      
      if (result.success) {
        if (result.error) {
          // Mensaje de confirmación de email
          setError(result.error)
          setIsRegisterMode(false)
          setEmail("")
          setPassword("")
          setFirstName("")
          setLastName("")
          setPhone("")
          setConfirmPassword("")
        } else {
          // Registro exitoso y usuario logueado automáticamente
          setError("")
          // El usuario será redirigido automáticamente por el contexto
        }
      } else {
        setError(result.error || "Error al crear la cuenta")
      }
    } catch (err) {
      setError("Error inesperado al crear la cuenta")
    } finally {
      setIsLoading(false)
    }
  }


  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold">
                {isRegisterMode ? "Crear Cuenta" : "Iniciar Sesión"}
              </CardTitle>
              <p className="text-muted-foreground">
                {isRegisterMode 
                  ? "Únete a ZuliSalud y accede a nuestros productos"
                  : "Accede a tu cuenta de ZuliSalud"
                }
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isRegisterMode ? (
                // Formulario de Login
                <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@email.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tu contraseña"
                    required
                  />
                </div>

                {error && (
                  <div className="text-red-600 text-sm text-center">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
                </Button>
              </form>

                  {/* Enlace de registro */}
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      ¿No tienes una cuenta?{" "}
                      <button
                        onClick={() => setIsRegisterMode(true)}
                        className="text-primary hover:underline font-medium"
                      >
                        Regístrate aquí
                      </button>
                    </p>
                  </div>
                </>
              ) : (
                // Formulario de Registro
                <>
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">Nombre</Label>
                        <Input
                          id="firstName"
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Tu nombre"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Apellido</Label>
                        <Input
                          id="lastName"
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          placeholder="Tu apellido"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="registerEmail">Email</Label>
                      <Input
                        id="registerEmail"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tu@email.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Teléfono</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+57 300 123 4567"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="registerPassword">Contraseña</Label>
                      <Input
                        id="registerPassword"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Mínimo 6 caracteres"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repite tu contraseña"
                        required
                      />
                    </div>

                    {error && (
                      <div className="text-red-600 text-sm text-center">
                        {error}
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? "Creando cuenta..." : "Crear Cuenta"}
                    </Button>
                  </form>

                  {/* Enlace de login */}
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      ¿Ya tienes una cuenta?{" "}
                      <button
                        onClick={() => setIsRegisterMode(false)}
                        className="text-primary hover:underline font-medium"
                      >
                        Inicia sesión aquí
                      </button>
                </p>
              </div>
                </>
              )}

            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}


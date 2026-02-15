"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function AccountDashboard() {
  const router = useRouter()

  useEffect(() => {
    // Redirigir automáticamente a Mi Perfil
    router.replace("/cuenta/perfil")
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-muted-foreground">
          Redirigiendo a Mi Perfil...
        </p>
      </div>
    </div>
  )
}

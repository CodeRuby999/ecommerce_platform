"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { getSupabaseClient } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  birthDate?: string
  gender?: string
  bio?: string
  avatar?: string
  createdAt: string
  isAdmin?: boolean
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<boolean>
  loginWithGoogle: () => Promise<void>
  register: (email: string, password: string, firstName: string, lastName: string, phone?: string) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const withTimeout = async <T,>(promise: Promise<T>, ms: number): Promise<T> => {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        setTimeout(() => reject(new Error("timeout")), ms)
      })
    ])
  }
  
  // Función para verificar si el usuario es administrador
  const checkAdminStatus = async (userId: string): Promise<boolean> => {
    const supabase = getSupabaseClient()
    if (!supabase) return false
    
    try {
      // Verificar en user_metadata (método principal)
      const { data: { user: authUser } } = await withTimeout(supabase.auth.getUser(), 4000)
      return authUser?.user_metadata?.isAdmin === true
    } catch (error) {
      // Si hay una excepción, retornar false sin loguear
      return false
    }
  }

  useEffect(() => {
    // Verificar sesión de Supabase
    const checkSession = async () => {
      const supabase = getSupabaseClient()
      if (!supabase) {
        setIsLoading(false)
        return
      }

      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          const isAdmin = session.user.user_metadata?.isAdmin === true ? true : await checkAdminStatus(session.user.id)
          const userData: User = {
            id: session.user.id,
            email: session.user.email || "",
            firstName: session.user.user_metadata?.full_name?.split(' ')[0] || "Usuario",
            lastName: session.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || "Google",
            phone: session.user.user_metadata?.phone || "",
            birthDate: session.user.user_metadata?.birth_date || "",
            gender: session.user.user_metadata?.gender || "No especificado",
            bio: "Cliente de ZuliSalud",
            avatar: session.user.user_metadata?.avatar_url || "/Logo distribuidor independiente omnilife.jpg",
            createdAt: session.user.created_at,
            isAdmin
          }
          setUser(userData)
        }
      } catch (error) {
        console.error('Error checking session:', error)
      } finally {
        setIsLoading(false)
      }
    }

    checkSession()

    // Escuchar cambios de autenticación
    const supabase = getSupabaseClient()
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (event === 'SIGNED_IN' && session?.user) {
            const isAdmin = session.user.user_metadata?.isAdmin === true ? true : await checkAdminStatus(session.user.id)
            const userData: User = {
              id: session.user.id,
              email: session.user.email || "",
              firstName: session.user.user_metadata?.full_name?.split(' ')[0] || "Usuario",
              lastName: session.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || "Google",
              phone: session.user.user_metadata?.phone || "",
              birthDate: session.user.user_metadata?.birth_date || "",
              gender: session.user.user_metadata?.gender || "No especificado",
              bio: "Cliente de ZuliSalud",
              avatar: session.user.user_metadata?.avatar_url || "/Logo distribuidor independiente omnilife.jpg",
              createdAt: session.user.created_at,
              isAdmin
            }
            setUser(userData)
          } else if (event === 'SIGNED_OUT') {
            setUser(null)
            router.push('/')
          }
        }
      )

      return () => subscription.unsubscribe()
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      console.error('Supabase client not available')
      return false
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        console.error('Login error:', error.message)
        return false
      }

      if (data.user && data.session) {
        const isAdmin = data.user.user_metadata?.isAdmin === true ? true : await checkAdminStatus(data.user.id)
        const userData: User = {
          id: data.user.id,
          email: data.user.email || "",
          firstName: data.user.user_metadata?.full_name?.split(' ')[0] || "Usuario",
          lastName: data.user.user_metadata?.full_name?.split(' ').slice(1).join(' ') || "",
          phone: data.user.user_metadata?.phone || "",
          birthDate: data.user.user_metadata?.birth_date || "",
          gender: data.user.user_metadata?.gender || "No especificado",
          bio: "Cliente de ZuliSalud",
          avatar: data.user.user_metadata?.avatar_url || "/Logo distribuidor independiente omnilife.jpg",
          createdAt: data.user.created_at,
          isAdmin
        }
        setUser(userData)
        return true
      }

      return false
    } catch (error) {
      console.error('Login error:', error)
      return false
    }
  }

  const loginWithGoogle = async (): Promise<void> => {
    const supabase = getSupabaseClient()
    if (!supabase) return

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/cuenta`
        }
      })
      if (error) {
        console.error('Error signing in with Google:', error)
      }
    } catch (error) {
      console.error('Error signing in with Google:', error)
    }
  }

  const register = async (email: string, password: string, firstName: string, lastName: string, phone?: string): Promise<{ success: boolean; error?: string }> => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      return { success: false, error: "Error de configuración" }
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: `${firstName} ${lastName}`,
            first_name: firstName,
            last_name: lastName,
            phone: phone || "",
            birth_date: "",
            gender: "No especificado",
            bio: "Cliente de ZuliSalud"
          }
        }
      })

      if (error) {
        console.error('Error registering user:', error)
        
        // Manejar errores específicos de Supabase
        if (error.message.includes('rate limit') || error.message.includes('Email rate limit')) {
          return { 
            success: false, 
            error: "Se ha excedido el límite de envío de emails. Por favor, espera unos minutos antes de intentar nuevamente." 
          }
        }
        
        return { success: false, error: error.message }
      }

      if (data.user) {
        // Si el registro es exitoso y el usuario no necesita confirmación de email
        if (data.session) {
          const userData: User = {
            id: data.user.id,
            email: data.user.email || "",
            firstName: firstName,
            lastName: lastName,
            phone: phone || "",
            birthDate: "",
            gender: "No especificado",
            bio: "Cliente de ZuliSalud",
            avatar: "/Logo distribuidor independiente omnilife.jpg",
            createdAt: data.user.created_at
          }
          setUser(userData)
          router.push('/')
        } else {
          // Si necesita confirmación de email
          return { success: true, error: "Por favor revisa tu email para confirmar tu cuenta" }
        }
      }

      return { success: true }
    } catch (error) {
      console.error('Error registering user:', error)
      return { success: false, error: "Error inesperado al crear la cuenta" }
    }
  }

  const logout = async (): Promise<void> => {
    const supabase = getSupabaseClient()
    if (supabase) {
      try {
        await supabase.auth.signOut()
      } catch (error) {
        console.error('Error signing out:', error)
      }
    }
    setUser(null)
    router.push('/')
  }

  const updateProfile = async (data: Partial<User>): Promise<boolean> => {
    if (!user) return false
    
    const updatedUser = { ...user, ...data }
    setUser(updatedUser)
    return true
  }

  const isAdmin = user?.isAdmin === true

  return (
    <AuthContext.Provider value={{ user, isLoading, isAdmin, login, loginWithGoogle, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

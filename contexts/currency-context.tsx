"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface CurrencyContextType {
  currency: string
  setCurrency: (currency: string) => void
  convertPrice: (price: number, fromCurrency?: string) => number
  formatPrice: (price: number, fromCurrency?: string) => string
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined)

// Tasas de cambio aproximadas (en producción esto vendría de una API)
const exchangeRates: Record<string, number> = {
  eur: 1, // Euro como base
  usd: 1.08, // 1 EUR = 1.08 USD
  cop: 4200, // 1 EUR = 4200 COP
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState("cop")

  useEffect(() => {
    // Cargar moneda guardada
    const savedCurrency = localStorage.getItem('userCurrency')
    if (savedCurrency) {
      setCurrency(savedCurrency)
    }
  }, [])

  const convertPrice = (price: number, fromCurrency: string = "cop"): number => {
    if (fromCurrency === currency) return price
    
    // Convertir a COP primero (asumiendo que los precios en BD están en COP)
    const priceInCop = fromCurrency === "cop" ? price : price * exchangeRates[fromCurrency] / exchangeRates.cop
    
    // Convertir a la moneda objetivo
    if (currency === "cop") return priceInCop
    return priceInCop * exchangeRates[currency] / exchangeRates.cop
  }

  const formatPrice = (price: number, fromCurrency: string = "cop"): string => {
    const convertedPrice = convertPrice(price, fromCurrency)
    
    switch (currency) {
      case "usd":
        return `$${convertedPrice.toFixed(2)}`
      case "cop":
        return `$${Math.round(convertedPrice).toLocaleString()}`
      case "eur":
      default:
        return `€${convertedPrice.toFixed(2)}`
    }
  }

  const handleSetCurrency = (newCurrency: string) => {
    setCurrency(newCurrency)
    localStorage.setItem('userCurrency', newCurrency)
  }

  return (
    <CurrencyContext.Provider value={{ 
      currency, 
      setCurrency: handleSetCurrency, 
      convertPrice, 
      formatPrice 
    }}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const context = useContext(CurrencyContext)
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider')
  }
  return context
}




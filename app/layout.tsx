import type React from "react";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Manrope } from "next/font/google";
import { FavoritesProvider } from "@/contexts/favorites-context";
import { AuthProvider } from "@/contexts/auth-context";
import { CurrencyProvider } from "@/contexts/currency-context";
import { CategoriesProvider } from "@/contexts/categories-context";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "ZuliSalud - Tu Tienda de Salud y Bienestar",
  description:
    "Descubre productos de salud, suplementos y bienestar de calidad con envío rápido y seguro. Tu bienestar es nuestra prioridad.",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geist.variable} ${manrope.variable} antialiased`}
    >
      <body>
          <AuthProvider>
            <CurrencyProvider>
              <CategoriesProvider>
                <FavoritesProvider>
                  {children}
                  <Toaster />
                </FavoritesProvider>
              </CategoriesProvider>
            </CurrencyProvider>
          </AuthProvider>
      </body>
    </html>
  );
}

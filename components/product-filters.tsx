"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Filter, Star, TrendingUp } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { useCategories } from "@/hooks/use-categories";

export interface Filters {
  category: string;
  priceRange: [number, number];
  brands: string[];
  colors: string[];
  sizes: string[];
  rating: number;
  inStock: boolean;
  bestSellers: boolean;
  topRated: boolean;
}

interface ProductFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
}

const brands = [
  { id: "supreme", name: "Supreme", count: 45 },
  { id: "magnus", name: "Magnus", count: 67 },
  { id: "teatino", name: "Teatino", count: 34 },
  { id: "aloe-beta", name: "Aloe Beta", count: 28 },
  { id: "optimus", name: "Optimus", count: 41 },
  { id: "starbien", name: "Starbien", count: 52 },
];

const colors = [
  { id: "natural", name: "Natural", hex: "#F5F5DC" },
  { id: "chocolate", name: "Chocolate", hex: "#8B4513" },
  { id: "vainilla", name: "Vainilla", hex: "#F3E5AB" },
  { id: "fresa", name: "Fresa", hex: "#FF69B4" },
  { id: "naranja", name: "Naranja", hex: "#FFA500" },
  { id: "limon", name: "Limón", hex: "#FFFF00" },
];

const sizes = ["30 caps", "60 caps", "90 caps", "120 caps", "240g", "480g"];

export function ProductFilters({
  filters,
  onFiltersChange,
}: ProductFiltersProps) {
  const { categories, loading: categoriesLoading } = useCategories();
  const [priceRange, setPriceRange] = useState<[number, number]>(
    filters.priceRange
  );

  // Sincronizar el estado local con los filtros cuando cambien
  useEffect(() => {
    setPriceRange(filters.priceRange);
  }, [filters.priceRange]);

  const updateFilters = (key: keyof Filters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    onFiltersChange(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters: Filters = {
      category: "",
      priceRange: [0, 323000],
      brands: [],
      colors: [],
      sizes: [],
      rating: 0,
      inStock: false,
      bestSellers: false,
      topRated: false,
    };
    onFiltersChange(clearedFilters);
    setPriceRange([0, 323000]);
  };

  const hasActiveFilters =
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 323000 ||
    filters.bestSellers ||
    filters.topRated ||
    filters.brands.length > 0 ||
    filters.colors.length > 0 ||
    filters.sizes.length > 0 ||
    filters.rating > 0 ||
    filters.inStock;

  return (
    <div className="space-y-6">
      {/* Header con botón de limpiar filtros */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4" />
          <h3 className="font-semibold">Filtros</h3>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3 mr-1" />
            Limpiar
          </Button>
        )}
      </div>

      {/* Filtros de Productos Destacados */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Productos Destacados</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="best-sellers"
              checked={filters.bestSellers}
              onCheckedChange={(checked) =>
                updateFilters("bestSellers", checked)
              }
            />
            <label
              htmlFor="best-sellers"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center space-x-2"
            >
              <TrendingUp className="h-4 w-4 text-orange-500" />
              <span>Más Vendidos</span>
            </label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="top-rated"
              checked={filters.topRated}
              onCheckedChange={(checked) => updateFilters("topRated", checked)}
            />
            <label
              htmlFor="top-rated"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 flex items-center space-x-2"
            >
              <Star className="h-4 w-4 text-yellow-500" />
              <span>Mejor Valorados</span>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Rango de Precio */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Rango de Precio</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Slider
            value={priceRange}
            onValueChange={(value) => {
              setPriceRange(value as [number, number]);
              updateFilters("priceRange", value);
            }}
            max={323000}
            step={1000}
            className="w-full"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>${priceRange[0].toLocaleString("es-CO")}</span>
            <span>${priceRange[1].toLocaleString("es-CO")}</span>
          </div>
        </CardContent>
      </Card>

      {/* (El resto de filtros fueron removidos por solicitud) */}
    </div>
  );
}

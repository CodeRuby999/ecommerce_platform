"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatCOP } from "@/lib/utils"
import { useCurrency } from "@/contexts/currency-context";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Star,
  Heart,
  Share2,
  Truck,
  Shield,
  RotateCcw,
  Plus,
  Minus,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useFavorites } from "@/contexts/favorites-context";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  brand: string;
  sku: string;
  inStock: boolean;
  stockCount: number;
  colors: Array<{ id: string; name: string; hex: string }>;
  storageOptions?: string[];
  description: string;
  features: string[];
  specifications: Record<string, string>;
  shipping: {
    free: boolean;
    estimatedDays: string;
    express: string;
  };
  warranty: string;
  returnPolicy: string;
}

interface ProductInfoProps {
  product: Product;
}

export function ProductInfo({ product }: ProductInfoProps) {
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.id || ""
  );
  const [selectedStorage, setSelectedStorage] = useState(
    product.storageOptions?.[1] || ""
  );
  const [quantity, setQuantity] = useState(1);
  // Cart functionality removed - replaced with WhatsApp contact
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { formatPrice } = useCurrency();

  const discountPercentage = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : 0;

  const handleContact = () => {
    const message = encodeURIComponent(
      `Hola! Estoy interesado en el producto: ${product.name} - ${formatPrice(product.price * quantity, "cop")}`
    );
    const whatsappPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Product Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          {product.badge && (
            <Badge
              variant={product.badge === "Oferta" ? "destructive" : "secondary"}
            >
              {product.badge}
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2">
          {product.name}
        </h1>
        <p className="text-muted-foreground mb-4">{product.brand}</p>

        {/* Rating */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.floor(product.rating || 0)
                    ? "text-yellow-400 fill-current"
                    : "text-muted-foreground"
                }`}
              />
            ))}
            <span className="text-sm font-medium ml-2">
              {product.rating ? product.rating.toFixed(1) : "0.0"}
            </span>
          </div>
          <span className="text-sm text-muted-foreground">
            ({product.reviews || 0} reseñas)
          </span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-4 mb-6">
          <span className="text-3xl font-bold text-foreground">
            {formatPrice(product.price, "cop")}
          </span>
          {product.originalPrice && (
            <>
              <span className="text-xl text-muted-foreground line-through">
                {formatCOP(product.originalPrice)}
              </span>
              <Badge variant="destructive" className="text-sm">
                -{discountPercentage}%
              </Badge>
            </>
          )}
        </div>


        {/* Product Features */}
        {product.features && product.features.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Características</h3>
            <ul className="space-y-2">
              {product.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Color Selection */}
      {product.colors.length > 0 && (
        <div>
          <h3 className="text-sm font-medium mb-3">
            Color: {product.colors.find((c) => c.id === selectedColor)?.name}
          </h3>
          <div className="flex gap-3">
            {product.colors.map((color) => (
              <button
                key={color.id}
                className={`w-10 h-10 rounded-full border-2 transition-colors ${
                  selectedColor === color.id
                    ? "border-primary"
                    : "border-border hover:border-muted-foreground"
                }`}
                style={{ backgroundColor: color.hex }}
                onClick={() => setSelectedColor(color.id)}
                title={color.name}
              />
            ))}
          </div>
        </div>
      )}

      {/* Storage Selection */}
      {product.storageOptions && (
        <div>
          <h3 className="text-sm font-medium mb-3">Almacenamiento</h3>
          <div className="grid grid-cols-2 gap-2">
            {product.storageOptions.map((storage) => (
              <Button
                key={storage}
                variant={selectedStorage === storage ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedStorage(storage)}
              >
                {storage}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Quantity */}
      <div>
        <h3 className="text-sm font-medium mb-3">Cantidad</h3>
        <div className="flex items-center gap-3">
          <div className="flex items-center border border-border rounded-lg">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="w-4 h-4" />
            </Button>
            <span className="px-4 py-2 text-sm font-medium">{quantity}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setQuantity(Math.min(product.stockCount, quantity + 1))
              }
              disabled={quantity >= product.stockCount}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 flex flex-col items-center mt-4">
        <Button
          size="lg"
          className="w-full font-serif bg-primary hover:bg-primary/90 text-primary-foreground"
          disabled={!product.inStock}
          onClick={handleContact}
        >
          <WhatsAppIcon className="w-5 h-5 mr-2" />
          Contáctanos - {formatPrice(product.price * quantity, "cop")}
        </Button>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent"
            onClick={() => {
              const productId = Number(product.id);
              if (isFavorite(productId)) {
                removeFavorite(productId);
              } else {
                addFavorite({
                  id: productId,
                  name: product.name,
                  price: product.price,
                  originalPrice: product.originalPrice,
                  image: "/premium-smartphone.png", // You might want to get this from product data
                  brand_slug: product.brand_slug,
                  rating: product.rating,
                  review_count: product.review_count,
                });
              }
            }}
          >
            <Heart
              className={`w-4 h-4 mr-2 ${
                isFavorite(Number(product.id))
                  ? "fill-current text-red-500"
                  : ""
              }`}
            />
            {isFavorite(Number(product.id))
              ? "En Favoritos"
              : "Añadir a Favoritos"}
          </Button>
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" />
            Compartir
          </Button>
        </div>
      </div>


      {/* Product Description */}
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-3">Descripción</h3>
        <p className="text-muted-foreground leading-relaxed">
          {product.description}
        </p>
      </div>
    </div>
  );
}


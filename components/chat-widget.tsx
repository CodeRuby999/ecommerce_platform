"use client";

import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCOP } from "@/lib/utils"
import { useCurrency } from "@/contexts/currency-context";
import { WhatsAppIcon } from "@/components/whatsapp-icon";

type ChatWidgetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: { id: string | number; name: string; price: number } | null;
};

export function ChatWidget({ open, onOpenChange, product }: ChatWidgetProps) {
  const [userMessage, setUserMessage] = useState("");
  const { formatPrice } = useCurrency();

  const whatsappPhone =
    process.env.NEXT_PUBLIC_WHATSAPP_PHONE; 

  const prefilled = useMemo(() => {
    const intro = product
      ? `Hola! Estoy interesado en el producto: ${product.name} - ${formatPrice(
          product.price, "cop"
        )}. `
      : "Hola! Tengo una consulta. ";
    return intro + (userMessage ? `\n\n${userMessage}` : "");
  }, [product, userMessage]);

  const handleSendWhatsApp = () => {
    const message = encodeURIComponent(prefilled);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${message}`;
    window.open(whatsappUrl, "_blank");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contáctanos por WhatsApp</DialogTitle>
          <DialogDescription>
            Responderemos lo antes posible. Tu conversación continuará en WhatsApp.
          </DialogDescription>
        </DialogHeader>

        {product && (
          <div className="rounded-md border p-3 text-sm">
            <div className="font-medium">{product.name}</div>
            <div className="text-muted-foreground">{formatCOP(product.price)}</div>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium">Mensaje</label>
          <Textarea
            value={userMessage}
            onChange={(e) => setUserMessage(e.target.value)}
            placeholder="Escribe tu consulta aquí..."
            className="min-h-[100px]"
          />
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSendWhatsApp} className="bg-primary text-primary-foreground">
            <WhatsAppIcon className="w-4 h-4 mr-2" /> Enviar por WhatsApp
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}



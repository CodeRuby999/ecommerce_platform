import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCOP(
  value: number,
  options?: { withCode?: boolean; maximumFractionDigits?: number }
) {
  const { withCode = true, maximumFractionDigits = 0 } = options || {};
  const formatted = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits,
  }).format(isFinite(value as number) ? value : 0);
  return withCode ? `COP ${formatted}` : formatted;
}

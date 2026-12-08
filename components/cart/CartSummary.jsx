"use client";

import { money } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";

// Total del carrito + la acción que le pase cada lugar (panel lateral o página)
export function CartSummary({ children, className = "" }) {
  const { total, count } = useStore();
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex justify-between text-sm text-muted">
        <span>{count} {count === 1 ? "producto" : "productos"}</span>
        <span>Entrega digital gratis</span>
      </div>
      <div className="flex justify-between text-lg">
        <span>Total</span>
        <b>{money(total)}</b>
      </div>
      {children}
      <p className="text-center text-xs text-muted">Los códigos aparecen al pagar y te llegan por email.</p>
    </div>
  );
}

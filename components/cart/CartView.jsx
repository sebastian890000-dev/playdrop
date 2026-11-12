"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { CartEmpty, CartSuccess } from "@/components/cart/CartStates";

export function CartView() {
  const { ready, lines, user, clear } = useStore();
  const [paidEmail, setPaidEmail] = useState(null);

  if (!ready) return null; // esperamos a leer el carrito guardado
  if (paidEmail) return <CartSuccess email={paidEmail} />;
  if (lines.length === 0) {
    return <div className="flex rounded-2xl border border-line"><CartEmpty /></div>;
  }

  const pay = () => {
    // Demo: acá iría la pasarela de pago (Mercado Pago, Stripe, etc.)
    setPaidEmail(user.email);
    clear();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-5 rounded-2xl border border-line bg-panel p-6">
        {lines.map((line) => <CartItem key={line.id} line={line} />)}
      </ul>
      <CartSummary className="h-fit rounded-2xl border border-line bg-panel p-6 lg:sticky lg:top-24">
        {user ? (
          <button className="btn btn-primary btn-lg w-full" onClick={pay}>Pagar y recibir claves</button>
        ) : (
          <>
            <Link href="/login?next=/carrito" className="btn btn-primary btn-lg w-full">Iniciar sesión para pagar</Link>
            <p className="text-center text-sm text-muted">
              ¿No tenés cuenta? <Link href="/registro?next=/carrito" className="text-accent">Creala gratis</Link>
            </p>
          </>
        )}
      </CartSummary>
    </div>
  );
}

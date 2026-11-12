"use client";

import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { CartEmpty } from "@/components/cart/CartStates";

// Vista rápida del carrito; el pago se hace en /carrito
export function CartDrawer() {
  const { lines, cartOpen, setCartOpen } = useStore();
  if (!cartOpen) return null;
  const close = () => setCartOpen(false);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Carrito">
      <div className="absolute inset-0 bg-black/60" onClick={close} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-line bg-ink">
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 className="font-display text-xl font-bold">Tu carrito</h2>
          <button className="btn btn-ghost !px-3" onClick={close} aria-label="Cerrar">✕</button>
        </div>

        {lines.length === 0 ? (
          <CartEmpty onNavigate={close} />
        ) : (
          <>
            <ul className="flex-1 space-y-4 overflow-y-auto p-5">
              {lines.map((line) => <CartItem key={line.id} line={line} />)}
            </ul>
            <CartSummary className="border-t border-line p-5">
              <Link href="/carrito" className="btn btn-primary w-full" onClick={close}>Ir al carrito y pagar</Link>
            </CartSummary>
          </>
        )}
      </aside>
    </div>
  );
}

"use client";

import { useStore } from "@/components/StoreProvider";
import { CartIcon } from "@/components/ui/CartIcon";

export function CartButton() {
  const { count, setCartOpen } = useStore();
  return (
    <button
      className="btn btn-ghost relative !px-3"
      onClick={() => setCartOpen(true)}
      aria-label={`Abrir carrito, ${count} productos`}
    >
      <CartIcon />
      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-bold text-ink">
          {count}
        </span>
      )}
    </button>
  );
}

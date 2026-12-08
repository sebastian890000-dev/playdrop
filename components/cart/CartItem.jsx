"use client";

import Link from "next/link";
import { money, platformName, productUrl } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { Cover } from "@/components/product/Cover";
import { QuantityControl } from "@/components/cart/QuantityControl";

export function CartItem({ line }) {
  const { setQty, remove, setCartOpen } = useStore();
  const { stockOf } = useCatalog();
  const { id, qty, product: p } = line;
  const left = stockOf(p);

  return (
    <li className="flex gap-4">
      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md"><Cover p={p} /></div>
      <div className="flex flex-1 flex-col">
        <Link href={productUrl(p)} onClick={() => setCartOpen(false)} className="font-semibold hover:text-accent">
          {p.title}
        </Link>
        <p className="text-xs text-muted">{platformName(p.platform)}, código digital</p>
        {left === 0 && <p className="text-xs font-semibold text-accent">Se agotó. Quitalo para poder pagar.</p>}
        {left > 0 && qty > left && <p className="text-xs font-semibold text-accent">Solo quedan {left}. Bajá la cantidad para pagar.</p>}
        <div className="mt-auto flex items-center gap-2">
          <QuantityControl qty={qty} max={left} onChange={(n) => setQty(id, n)} />
          <button className="ml-3 text-xs text-muted hover:text-fg" onClick={() => remove(id)}>Quitar</button>
        </div>
      </div>
      <p className="font-semibold">{money(p.price * qty)}</p>
    </li>
  );
}

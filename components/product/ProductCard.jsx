"use client";

import Link from "next/link";
import { platformName, productUrl } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { Cover } from "@/components/product/Cover";
import { Price, discount } from "@/components/product/Price";

export function ProductCard({ p }) {
  const { add } = useStore();
  const off = discount(p);

  return (
    <article className="card group relative flex flex-col overflow-hidden rounded-xl border border-line bg-panel">
      <div className="relative aspect-[3/4] overflow-hidden">
        <div className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"><Cover p={p} /></div>
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-accent px-2 py-1 text-xs font-bold text-ink">-{off}%</span>
        )}
        <span className="absolute right-3 top-3 rounded-md bg-black/50 px-2 py-1 text-xs backdrop-blur">{platformName(p.platform)}</span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs text-muted">{p.genre}{p.rating ? ` · ★ ${p.rating}` : ""}</p>
        <h3 className="font-semibold">
          {/* El link cubre toda la tarjeta; el botón queda por encima */}
          <Link href={productUrl(p)} className="after:absolute after:inset-0">{p.title}</Link>
        </h3>
        <div className="mt-auto flex items-end justify-between pt-3">
          <Price price={p.price} oldPrice={p.oldPrice} />
          <button
            className="btn btn-primary relative z-10 !h-9 !px-3 text-sm"
            onClick={() => add(p.id)}
            aria-label={`Agregar ${p.title} al carrito`}
          >
            + Carrito
          </button>
        </div>
      </div>
    </article>
  );
}

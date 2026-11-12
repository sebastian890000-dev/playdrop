"use client";

import Link from "next/link";
import { platformName, productUrl } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { Cover } from "@/components/product/Cover";
import { Price } from "@/components/product/Price";

export function FeaturedCard({ p }) {
  const { add } = useStore();
  return (
    <div className="card group relative overflow-hidden rounded-2xl border border-line">
      <Link href={productUrl(p)} aria-label={`Ver ${p.title}`} className="block">
        <div className="aspect-[4/5] transition-transform duration-700 group-hover:scale-[1.02] lg:aspect-[4/4.6]">
          <Cover p={p} eager />
        </div>
      </Link>
      <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/60 p-4 backdrop-blur-md">
        <div>
          <p className="text-xs uppercase tracking-wider text-accent">Destacado de la semana</p>
          <p className="font-semibold">{p.title} · {platformName(p.platform)}</p>
        </div>
        <div className="flex items-center gap-3 text-right">
          <Price price={p.price} oldPrice={p.oldPrice} size="text-xl" />
          <button className="btn btn-primary" onClick={() => add(p.id)}>Comprar clave</button>
        </div>
      </div>
    </div>
  );
}

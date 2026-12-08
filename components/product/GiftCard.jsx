"use client";

import Link from "next/link";
import { money, productUrl } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { Cover } from "@/components/product/Cover";

export function GiftCard({ g }) {
  const { add } = useStore();
  return (
    <article className="card relative overflow-hidden rounded-xl border border-line bg-panel">
      <div className="aspect-[4/5]"><Cover p={g} /></div>
      <div className="flex items-center justify-between gap-2 p-4">
        <div>
          <p className="text-sm">
            <Link href={productUrl(g)} className="after:absolute after:inset-0">{g.title}</Link>
          </p>
          <p className="num font-bold">{money(g.price)}</p>
        </div>
        <button className="btn btn-ghost relative z-10 !h-9 text-sm" onClick={() => add(g.id)}>Agregar</button>
      </div>
    </article>
  );
}

"use client";

import Link from "next/link";
import { platformColor, platforms, productUrl } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { Cover } from "@/components/product/Cover";
import { PriceTag } from "@/components/product/PriceTag";
import { discount } from "@/components/product/Price";

const shortName = (slug) => platforms.find((pl) => pl.slug === slug)?.short ?? slug;

// Un juego apoyado en el estante, con el precio colgando en su etiqueta
export function ProductCard({ p }) {
  const { add } = useStore();
  const { stockOf } = useCatalog();
  const off = discount(p);
  const left = stockOf(p);
  const soldOut = left === 0;

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[27/32] overflow-hidden rounded-t-lg">
        <div className={`h-full w-full transition-transform duration-500 group-hover:-translate-y-1.5 ${soldOut ? "sold-out" : ""}`}>
          <Cover p={p} />
        </div>
        <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-xs font-bold text-white ${platformColor[p.platform] ?? "bg-fg"}`}>
          {shortName(p.platform)}
        </span>
        {soldOut && (
          <span className="absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-fg px-3 py-1 text-sm font-bold text-panel">Agotado</span>
        )}
        {off > 0 && !soldOut && (
          <span className="num absolute right-2.5 top-2.5 grid h-11 w-11 place-items-center rounded-full bg-accent text-sm font-extrabold text-white">
            -{off}%
          </span>
        )}
      </div>
      <div className="shelf" />
      <div className="flex items-start justify-between gap-2 pl-2">
        <PriceTag price={p.price} oldPrice={p.oldPrice} className={soldOut ? "tag-off" : ""} />
        <button
          className="btn btn-ghost relative z-10 mt-2 !h-9 !px-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => add(p.id)}
          disabled={soldOut}
          aria-label={soldOut ? `${p.title} está agotado` : `Agregar ${p.title} al carrito`}
        >
          {soldOut ? "Agotado" : "Agregar"}
        </button>
      </div>
      <h3 className="mt-3 font-semibold leading-snug">
        {/* El link cubre toda la tarjeta; el botón queda por encima */}
        <Link href={productUrl(p)} className="after:absolute after:inset-0 group-hover:text-accent">
          {p.title}
        </Link>
      </h3>
      <p className="text-sm text-muted">
        {p.genre}
        {left > 0 && left <= 2 && <span className="font-semibold text-accent">, {left === 1 ? "queda 1" : `quedan ${left}`}</span>}
      </p>
    </article>
  );
}

"use client";

import { platforms } from "@/lib/products";
import { useCatalog } from "@/components/CatalogProvider";
import { PlatformCard } from "@/components/sections/PlatformCard";

export function Platforms() {
  const { products } = useCatalog();
  return (
    <section aria-labelledby="consolas" className="pb-8">
      <div className="wrap">
        <h2 id="consolas" className="sr-only">Comprar por consola</h2>
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl lg:grid-cols-4">
          {platforms.map((pl) => (
            <PlatformCard
              key={pl.slug}
              slug={pl.slug}
              name={pl.name}
              short={pl.short}
              count={products.filter((p) => p.platform === pl.slug).length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

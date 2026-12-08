"use client";

import { platforms } from "@/lib/products";
import { useCatalog } from "@/components/CatalogProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/product/ProductGrid";

export function Deals() {
  const { products, sold } = useCatalog();

  // Unidades vendidas por juego; si todavía no hay ventas, manda el orden del catálogo (popularidad)
  const bestSellers = platforms.flatMap((pl) =>
    products
      .filter((p) => p.platform === pl.slug)
      .map((p, i) => ({ p, i }))
      .sort((a, b) => sold(b.p.id) - sold(a.p.id) || a.i - b.i)
      .slice(0, 2)
      .map(({ p }) => p)
  );

  return (
    <section className="py-20">
      <div className="wrap">
        <div className="mb-8">
          <SectionHeading title="Más vendidos" subtitle="Los juegos más pedidos en cada plataforma." href="/juegos" cta="Ver todos los juegos" />
        </div>
        <ProductGrid items={bestSellers} />
      </div>
    </section>
  );
}

"use client";

import { platformName } from "@/lib/products";
import { useCatalog } from "@/components/CatalogProvider";
import { ProductGrid } from "@/components/product/ProductGrid";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function RelatedProducts({ p }) {
  const { allProducts } = useCatalog();
  const related = allProducts
    .filter((x) => x.id !== p.id && x.kind === p.kind && x.platform === p.platform)
    .slice(0, 4);
  if (!related.length) return null;

  return (
    <section className="mt-20">
      <div className="mb-8">
        <SectionHeading
          title={`Más para ${platformName(p.platform)}`}
          href={p.kind === "giftcard" ? "/tarjetas-regalo" : `/plataforma/${p.platform}`}
        />
      </div>
      <ProductGrid items={related} />
    </section>
  );
}

import { platforms, products } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProductGrid } from "@/components/product/ProductGrid";

// Los 2 más vendidos de cada plataforma (el catálogo viene ordenado por popularidad)
const bestSellers = platforms.flatMap((pl) => products.filter((p) => p.platform === pl.slug).slice(0, 2));

export function Deals() {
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

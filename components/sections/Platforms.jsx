import { platforms, products } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PlatformCard } from "@/components/sections/PlatformCard";

export function Platforms() {
  return (
    <section className="border-b border-line bg-panel/40 py-20">
      <div className="wrap">
        <SectionHeading title="Claves por plataforma" subtitle="Elegí tu plataforma y mirá todo su catálogo." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {platforms.map((pl) => (
            <PlatformCard
              key={pl.slug}
              slug={pl.slug}
              name={pl.name}
              count={products.filter((p) => p.platform === pl.slug).length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

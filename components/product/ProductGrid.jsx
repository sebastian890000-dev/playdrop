import { ProductCard } from "@/components/product/ProductCard";

export function ProductGrid({ items, cols = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" }) {
  return (
    <div className={`grid gap-x-5 gap-y-12 ${cols}`}>
      {items.map((p) => <ProductCard key={p.id} p={p} />)}
    </div>
  );
}

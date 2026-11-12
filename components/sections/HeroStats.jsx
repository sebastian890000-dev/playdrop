import { products } from "@/lib/products";

const stats = [
  { value: "4", label: "plataformas" },
  { value: String(products.length), label: "juegos" },
  { value: "Bs.", label: "precios locales" },
];

export function HeroStats() {
  return (
    <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6">
      {stats.map((s) => (
        <div key={s.label}>
          <dt className="font-display text-2xl font-bold">{s.value}</dt>
          <dd className="text-sm text-muted">{s.label}</dd>
        </div>
      ))}
    </dl>
  );
}

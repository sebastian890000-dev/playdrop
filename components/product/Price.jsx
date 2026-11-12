import { money } from "@/lib/products";

export function Price({ price, oldPrice, size = "text-lg" }) {
  return (
    <div>
      {oldPrice && <p className="text-xs text-muted line-through">{money(oldPrice)}</p>}
      <p className={`${size} font-bold`}>{money(price)}</p>
    </div>
  );
}

export const discount = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

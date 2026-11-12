"use client";

import { useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { Price, discount } from "@/components/product/Price";

const perks = ["Entrega instantánea por email", "Clave oficial y verificada", "Soporte si la clave falla"];

export function BuyBox({ p, platform }) {
  const { add } = useStore();
  const router = useRouter();
  const off = discount(p);

  const buyNow = () => {
    add(p.id, { silent: true });
    router.push("/carrito");
  };

  return (
    <aside className="h-fit rounded-2xl border border-line bg-panel p-6 lg:sticky lg:top-24">
      <p className="text-sm text-muted">Clave de {platform.name} · {p.region}</p>
      <div className="mt-3 flex items-end gap-3">
        <Price price={p.price} oldPrice={p.oldPrice} size="text-4xl" />
        {off > 0 && <span className="mb-1 rounded-md bg-accent px-2 py-1 text-sm font-bold text-ink">-{off}%</span>}
      </div>
      <div className="mt-6 grid gap-3">
        <button className="btn btn-primary btn-lg w-full" onClick={buyNow}>Comprar ahora</button>
        <button className="btn btn-ghost btn-lg w-full" onClick={() => add(p.id)}>Agregar al carrito</button>
      </div>
      <ul className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
        {perks.map((t) => (
          <li key={t} className="flex gap-2"><span className="text-accent">✓</span>{t}</li>
        ))}
      </ul>
    </aside>
  );
}

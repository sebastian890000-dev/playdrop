"use client";

import Link from "next/link";
import { money, platformName } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { EmptyState } from "@/components/ui/EmptyState";

const dateFormat = new Intl.DateTimeFormat("es-BO", { dateStyle: "long", timeStyle: "short" });

export function MyOrders() {
  const { ready, user } = useStore();
  const { loaded, orders } = useCatalog();
  if (!ready || !loaded) return null;

  if (!user?.email) {
    return (
      <EmptyState
        title="Iniciá sesión para ver tus compras"
        text="Las compras hechas con tu cuenta quedan guardadas acá con sus códigos."
        href="/login?next=/mis-compras"
        cta="Iniciar sesión"
      />
    );
  }

  const mine = orders.filter((o) => o.userId === user.id);
  if (!mine.length) {
    return <EmptyState title="Todavía no compraste nada" text="Cuando pagues con tu cuenta, el pedido y sus códigos aparecen acá." href="/juegos" cta="Ver juegos" />;
  }

  return (
    <ol className="space-y-5">
      {mine.map((o) => (
        <li key={o.id} className="rounded-2xl border border-line bg-panel p-5 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line pb-4">
            <div>
              <p className="font-bold">Pedido <span className="num">{o.id}</span></p>
              <p className="text-sm text-muted">{dateFormat.format(new Date(o.date))}</p>
            </div>
            <p className="num text-lg font-extrabold">{money(o.total)}</p>
          </div>
          <ul className="mt-4 space-y-4">
            {o.items.map((i, idx) => (
              <li key={`${i.id}-${idx}`}>
                <p className="font-semibold">
                  {i.id ? <Link href={`/juego/${i.id}`} className="hover:text-accent">{i.title}</Link> : i.title}
                  {i.qty > 1 ? ` × ${i.qty}` : ""}
                </p>
                <p className="text-sm text-muted">{platformName(i.platform)}</p>
                {i.codes.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {i.codes.map((c) => (
                      <li key={c} className="num select-all rounded-md bg-ink px-3 py-1.5 font-mono text-sm tracking-wide">{c}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-muted">El código te llega por email.</p>
                )}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

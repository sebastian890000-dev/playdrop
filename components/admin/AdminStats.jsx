"use client";

import { money, platforms } from "@/lib/products";
import { platformColor } from "@/lib/products";
import { SalesByDay } from "@/components/admin/SalesByDay";

// Estadísticas a partir de las ventas registradas
export function AdminStats({ orders, products, stock }) {
  const games = orders.flatMap((o) => o.items).filter((i) => i.kind !== "giftcard");
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const units = games.reduce((s, i) => s + i.qty, 0);

  const byGame = new Map();
  for (const i of games) {
    const key = i.id ?? `eliminado:${i.title}`; // ventas de juegos que ya se eliminaron
    const row = byGame.get(key) ?? { id: key, title: i.title, platform: i.platform, units: 0, revenue: 0 };
    row.units += i.qty;
    row.revenue += i.qty * i.price;
    byGame.set(key, row);
  }
  const top = [...byGame.values()].sort((a, b) => b.units - a.units || b.revenue - a.revenue).slice(0, 5);
  const best = top[0];

  const byPlatform = platforms.map((pl) => ({
    ...pl,
    units: games.filter((i) => i.platform === pl.slug).reduce((s, i) => s + i.qty, 0),
  }));
  const maxPlatform = Math.max(1, ...byPlatform.map((p) => p.units));
  const outOfStock = products.filter((p) => stock(p.id) === 0).length;

  const tiles = [
    { label: "Ingresos", value: money(revenue) },
    { label: "Ventas", value: orders.length },
    { label: "Juegos vendidos", value: units },
    { label: "Juegos agotados", value: `${outOfStock} de ${products.length}`, warn: outOfStock > 0 },
  ];

  return (
    <section aria-labelledby="stats-title">
      <h2 id="stats-title" className="sr-only">Estadísticas</h2>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-xl border border-line bg-panel p-4">
            <dt className="text-sm text-muted">{t.label}</dt>
            <dd className={`num mt-1 text-2xl font-extrabold tracking-tight ${t.warn ? "text-accent" : ""}`}>{t.value}</dd>
          </div>
        ))}
      </dl>

      {orders.length === 0 ? (
        <p className="mt-3 rounded-xl border border-dashed border-line px-5 py-6 text-muted">
          Todavía no hay ventas. Cuando se pague un carrito, acá aparecen el juego más vendido y las ventas por consola.
        </p>
      ) : (
        <>
        <div className="mt-3">
          <SalesByDay orders={orders} />
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-xl border border-line bg-panel p-5">
            <h3 className="font-bold">Más vendidos</h3>
            {best && (
              <p className="mt-1 text-sm text-muted">
                El más vendido es <b className="text-fg">{best.title}</b>, con {best.units} {best.units === 1 ? "unidad" : "unidades"}.
              </p>
            )}
            <ol className="mt-4 space-y-3">
              {top.map((g) => (
                <li key={g.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                  <span className="truncate text-sm font-semibold">{g.title}</span>
                  <span className="num text-sm text-muted">
                    {g.units} u · {money(g.revenue)}
                  </span>
                  <span className="col-span-2 h-2 rounded-full bg-ink">
                    <span
                      className={`block h-full rounded-full ${platformColor[g.platform] ?? "bg-fg"}`}
                      style={{ width: `${(g.units / top[0].units) * 100}%` }}
                    />
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl border border-line bg-panel p-5">
            <h3 className="font-bold">Juegos vendidos por consola</h3>
            <ul className="mt-4 space-y-3">
              {byPlatform.map((pl) => (
                <li key={pl.slug} className="grid grid-cols-[4rem_1fr_2.5rem] items-center gap-3 text-sm">
                  <span className="font-semibold">{pl.short}</span>
                  <span className="h-2 rounded-full bg-ink">
                    <span className={`block h-full rounded-full ${platformColor[pl.slug]}`} style={{ width: `${(pl.units / maxPlatform) * 100}%` }} />
                  </span>
                  <span className="num text-right text-muted">{pl.units}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        </>
      )}
    </section>
  );
}

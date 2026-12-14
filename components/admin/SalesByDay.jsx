"use client";

import { useState } from "react";
import { money } from "@/lib/products";

const DAYS = 30;
const short = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short" });
const long = new Intl.DateTimeFormat("es-BO", { weekday: "long", day: "numeric", month: "long" });

// Clave del día en hora local (no UTC), para que una venta de noche no caiga en el día siguiente
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

// Ingresos y cantidad de ventas de cada uno de los últimos 30 días, incluido hoy
function buildDays(orders) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (DAYS - 1 - i));
    return { date, key: dayKey(date), revenue: 0, count: 0 };
  });
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const o of orders) {
    const day = byKey.get(dayKey(new Date(o.date)));
    if (!day) continue;
    day.revenue += o.total;
    day.count += 1;
  }
  return days;
}

// Tope del eje redondeado hacia arriba (100, 200, 500, 1000…), para leer las líneas de guía
function niceMax(value) {
  if (value <= 0) return 100;
  const pow = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * pow >= value);
  return step * pow;
}

export function SalesByDay({ orders }) {
  const [active, setActive] = useState(null);
  const days = buildDays(orders);
  const total = days.reduce((s, d) => s + d.revenue, 0);
  const count = days.reduce((s, d) => s + d.count, 0);
  const best = days.reduce((b, d) => (d.revenue > b.revenue ? d : b), days[0]);
  const max = niceMax(best.revenue);
  const hovered = active === null ? null : days[active];

  return (
    <section aria-labelledby="by-day-title" className="rounded-xl border border-line bg-panel p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 id="by-day-title" className="font-bold">Ventas por día</h3>
        <p className="text-sm text-muted">Últimos {DAYS} días</p>
      </div>
      <p className="mt-1 text-sm text-muted">
        <b className="num text-fg">{money(total)}</b> en {count} {count === 1 ? "venta" : "ventas"}
        {best.revenue > 0 && (
          <>
            . El mejor día fue el {short.format(best.date)}, con <b className="num text-fg">{money(best.revenue)}</b>.
          </>
        )}
      </p>

      {/* Gráfico: una barra por día, alto según los ingresos */}
      <figure className="mt-5" aria-label={`Ingresos por día de los últimos ${DAYS} días. El detalle está en la tabla de abajo.`}>
        <div className="relative grid grid-cols-[auto_1fr] gap-x-3">
          {/* Eje vertical: 0, la mitad y el tope */}
          <div className="num relative h-44 w-14 text-right text-xs text-muted" aria-hidden>
            <span className="absolute right-0 top-0 -translate-y-1/2">{money(max)}</span>
            <span className="absolute right-0 top-1/2 -translate-y-1/2">{money(max / 2)}</span>
            <span className="absolute bottom-0 right-0 translate-y-1/2">Bs. 0</span>
          </div>

          <div className="relative h-44" onMouseLeave={() => setActive(null)}>
            {/* Líneas de guía suaves */}
            <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between">
              <span className="border-t border-line" />
              <span className="border-t border-dashed border-line/70" />
              <span className="border-t border-line" />
            </div>

            {/* Barras. La zona sensible ocupa toda la columna, más grande que la barra. */}
            <div className="absolute inset-0 grid gap-[2px]" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(0, 1fr))` }}>
              {days.map((d, i) => (
                <div
                  key={d.key}
                  className="relative flex h-full items-end"
                  onMouseEnter={() => setActive(i)}
                  aria-hidden
                >
                  <span
                    className={`block w-full rounded-t-[4px] transition-colors ${active === i ? "bg-accent" : "bg-fg"}`}
                    style={{ height: d.revenue ? `max(3px, ${(d.revenue / max) * 100}%)` : 0 }}
                  />
                </div>
              ))}
            </div>

            {/* Tooltip del día bajo el mouse */}
            {hovered && (
              <div
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-fg px-3 py-2 text-xs text-panel shadow-lg"
                style={{
                  left: `${((active + 0.5) / DAYS) * 100}%`,
                  top: `${100 - Math.min(100, (hovered.revenue / max) * 100)}%`,
                  marginTop: "-8px",
                }}
              >
                <p className="font-semibold first-letter:uppercase">{long.format(hovered.date)}</p>
                <p className="num">
                  {money(hovered.revenue)}, {hovered.count} {hovered.count === 1 ? "venta" : "ventas"}
                </p>
              </div>
            )}
          </div>

          {/* Eje horizontal: una fecha cada 5 días y hoy */}
          <div />
          <div className="relative mt-2 h-4 text-xs text-muted" aria-hidden>
            {days.map((d, i) =>
              i % 5 === 0 || i === DAYS - 1 ? (
                <span
                  key={d.key}
                  className="absolute -translate-x-1/2 whitespace-nowrap"
                  style={{ left: `${((i + 0.5) / DAYS) * 100}%` }}
                >
                  {i === DAYS - 1 ? "Hoy" : short.format(d.date)}
                </span>
              ) : null
            )}
          </div>
        </div>
      </figure>

      {/* Vista de tabla: los mismos datos, para leer con precisión o con lector de pantalla */}
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer font-semibold text-muted hover:text-fg">Ver tabla de ventas por día</summary>
        <table className="mt-3 w-full text-left">
          <thead className="text-muted">
            <tr className="border-b border-line">
              <th scope="col" className="py-2 font-medium">Día</th>
              <th scope="col" className="py-2 text-right font-medium">Ventas</th>
              <th scope="col" className="py-2 text-right font-medium">Ingresos</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.key} className="border-b border-line last:border-0">
                <td className="py-1.5 first-letter:uppercase">{long.format(d.date)}</td>
                <td className="num py-1.5 text-right">{d.count}</td>
                <td className="num py-1.5 text-right">{money(d.revenue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

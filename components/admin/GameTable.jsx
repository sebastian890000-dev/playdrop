"use client";

import { useState } from "react";
import Link from "next/link";
import { money, platforms, productUrl } from "@/lib/products";

// Lista de juegos con su stock de códigos y lo vendido
export function GameTable({ products, stock, sold, onEdit }) {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("todas");
  const [onlyEmpty, setOnlyEmpty] = useState(false);

  const t = q.trim().toLowerCase();
  const rows = products.filter(
    (p) =>
      (!t || p.title.toLowerCase().includes(t)) &&
      (platform === "todas" || p.platform === platform) &&
      (!onlyEmpty || stock(p.id) === 0)
  );
  const short = (slug) => platforms.find((p) => p.slug === slug)?.short ?? slug;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar juego"
          aria-label="Buscar juego"
          className="field !h-10 max-w-xs"
        />
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label="Consola" className="field !h-10 !w-auto">
          <option value="todas">Todas las consolas</option>
          {platforms.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyEmpty} onChange={(e) => setOnlyEmpty(e.target.checked)} className="h-4 w-4 accent-[var(--color-accent)]" />
          Solo agotados
        </label>
        <p className="ml-auto text-sm text-muted">{rows.length} juegos</p>
      </div>

      <div className="relative mt-4 overflow-x-auto rounded-xl border border-line bg-panel">
        <table className="w-full min-w-[640px] whitespace-nowrap text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Juego</th>
              <th scope="col" className="px-4 py-3 font-medium">Consola</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Precio</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Códigos</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Vendidos</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const n = stock(p.id);
              return (
                <tr key={p.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt="" className="h-12 w-9 shrink-0 rounded object-cover" />
                      ) : (
                        <span className="h-12 w-9 shrink-0 rounded bg-ink" />
                      )}
                      <div>
                        <Link href={productUrl(p)} className="font-semibold hover:text-accent">{p.title}</Link>
                        <p className="text-xs text-muted">{p.genre}{p.custom ? ", agregado en el panel" : ""}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{short(p.platform)}</td>
                  <td className="num px-4 py-3 text-right">{money(p.price)}</td>
                  <td className="num px-4 py-3 text-right">
                    {n > 0 ? n : <span className="font-semibold text-accent">Agotado</span>}
                  </td>
                  <td className="num px-4 py-3 text-right">{sold(p.id)}</td>
                  <td className="px-4 py-3 text-right">
                    <button className="btn btn-ghost !h-8 !px-3 text-sm" onClick={() => onEdit(p.id)} aria-label={`Editar ${p.title}`}>
                      Editar
                    </button>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">No hay juegos con esos filtros.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { money, platforms } from "@/lib/products";
import { FilterGroup } from "@/components/catalog/FilterGroup";

export function CatalogFilters({ items, priceCap, filters, onChange, onReset, showPlatform }) {
  const hasSales = items.some((p) => p.oldPrice);
  const set = (patch) => onChange({ ...filters, ...patch });
  // Solo mostramos los géneros que existen en esta lista
  const genres = [...new Set(items.map((p) => p.genre))].sort();

  const toggleGenre = (g) =>
    set({ genres: filters.genres.includes(g) ? filters.genres.filter((x) => x !== g) : [...filters.genres, g] });

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold">Filtros</h2>
        <button className="text-sm text-muted hover:text-fg" onClick={onReset}>Limpiar</button>
      </div>

      {showPlatform && (
        <FilterGroup title="Plataforma">
          <select
            className="field"
            value={filters.platform}
            onChange={(e) => set({ platform: e.target.value })}
            aria-label="Plataforma"
          >
            <option value="todas">Todas</option>
            {platforms.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </FilterGroup>
      )}

      {genres.length > 1 && (
        <FilterGroup title="Género">
          <div className="flex flex-wrap gap-2">
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => toggleGenre(g)}
                aria-pressed={filters.genres.includes(g)}
                className={`btn !h-8 !px-3 text-xs ${filters.genres.includes(g) ? "btn-primary" : "btn-ghost"}`}
              >
                {g}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title={`Precio máximo: ${money(filters.maxPrice)}`}>
        <input
          type="range"
          min="0"
          max={priceCap}
          step="10"
          value={filters.maxPrice}
          onChange={(e) => set({ maxPrice: Number(e.target.value) })}
          className="w-full accent-[var(--color-accent)]"
          aria-label="Precio máximo"
        />
      </FilterGroup>

      {hasSales && (
      <label className="flex cursor-pointer items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={filters.onlySale}
          onChange={(e) => set({ onlySale: e.target.checked })}
          className="h-4 w-4 accent-[var(--color-accent)]"
        />
        Solo ofertas
      </label>
      )}
    </aside>
  );
}

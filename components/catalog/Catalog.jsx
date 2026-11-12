"use client";

import { useMemo, useState } from "react";
import { ProductGrid } from "@/components/product/ProductGrid";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { SortSelect, sorters } from "@/components/catalog/SortSelect";
import { EmptyState } from "@/components/ui/EmptyState";

// Catálogo reutilizable: lo usan plataforma, todos los juegos y buscar.
export function Catalog({ items, showPlatform = true }) {
  // El tope del filtro de precio se calcula según los productos de esta lista
  const priceCap = Math.ceil(Math.max(...items.map((p) => p.price)) / 50) * 50;
  const initialFilters = { genres: [], platform: "todas", onlySale: false, maxPrice: priceCap };
  const [filters, setFilters] = useState(initialFilters);
  const [sort, setSort] = useState("relevancia");

  const shown = useMemo(() => {
    const list = items.filter(
      (p) =>
        (filters.genres.length === 0 || filters.genres.includes(p.genre)) &&
        (filters.platform === "todas" || p.platform === filters.platform) &&
        (!filters.onlySale || p.oldPrice) &&
        p.price <= filters.maxPrice
    );
    return [...list].sort(sorters[sort]);
  }, [items, filters, sort]);

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <CatalogFilters
        items={items}
        priceCap={priceCap}
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(initialFilters)}
        showPlatform={showPlatform}
      />
      <div>
        <div className="mb-5 flex items-center justify-between gap-4">
          <p className="text-sm text-muted">{shown.length} resultados</p>
          <SortSelect value={sort} onChange={setSort} />
        </div>
        {shown.length ? (
          <ProductGrid items={shown} cols="grid-cols-2 md:grid-cols-3" />
        ) : (
          <EmptyState title="No hay juegos con esos filtros" text="Probá quitar algún filtro." />
        )}
      </div>
    </div>
  );
}

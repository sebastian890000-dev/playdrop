"use client";

import { useCatalog } from "@/components/CatalogProvider";
import { platformName } from "@/lib/products";
import { Catalog } from "@/components/catalog/Catalog";
import { EmptyState } from "@/components/ui/EmptyState";

// Catálogo que incluye los juegos agregados o editados en el panel admin.
// platform: filtra por consola. query: búsqueda por título, género o consola.
export function LiveCatalog({ platform, query, showPlatform = true }) {
  const { products, allProducts } = useCatalog();
  let items = platform ? products.filter((p) => p.platform === platform) : products;

  if (query !== undefined) {
    const t = query.trim().toLowerCase();
    items = t
      ? allProducts.filter((p) => [p.title, p.genre, platformName(p.platform)].some((s) => s.toLowerCase().includes(t)))
      : [];
    if (!items.length) {
      return <EmptyState title="No encontramos nada" text="Probá con otro nombre o mirá todos los juegos." href="/juegos" cta="Ver juegos" />;
    }
  }

  // key: reinicia los filtros cuando cambia la lista
  return <Catalog key={`${platform}-${query}-${items.length}`} items={items} showPlatform={showPlatform} />;
}

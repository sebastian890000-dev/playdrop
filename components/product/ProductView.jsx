"use client";

import { getPlatform } from "@/lib/products";
import { useCatalog } from "@/components/CatalogProvider";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState } from "@/components/ui/EmptyState";
import { Cover } from "@/components/product/Cover";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductInfo } from "@/components/product/ProductInfo";
import { ActivationSteps } from "@/components/product/ActivationSteps";
import { RelatedProducts } from "@/components/product/RelatedProducts";

// Ficha del juego. initial viene del catálogo base; si el juego se editó o se
// agregó en el panel admin, se muestra la versión guardada.
export function ProductView({ id, initial }) {
  const { loaded, getProduct, stockOf } = useCatalog();
  // Si el admin eliminó el juego, ya no se muestra aunque esté en el catálogo base
  const p = getProduct(id) ?? (loaded ? null : initial);

  if (!p) {
    if (!loaded) return null;
    return (
      <div className="wrap py-16">
        <EmptyState title="No encontramos este juego" text="Puede que ya no esté en la tienda." href="/juegos" cta="Ver juegos" />
      </div>
    );
  }
  const platform = getPlatform(p.platform);

  return (
    <div className="wrap py-10">
      <Breadcrumbs
        items={[
          p.kind === "giftcard"
            ? { label: "Tarjetas regalo", href: "/tarjetas-regalo" }
            : { label: platform.name, href: `/plataforma/${platform.slug}` },
          { label: p.title },
        ]}
      />

      {/* En móvil: info → compra → activación. En escritorio la compra queda fija a la derecha. */}
      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-8 md:grid-cols-[280px_1fr]">
          <div className={`aspect-[3/4] max-w-xs overflow-hidden rounded-2xl border border-line md:max-w-none ${stockOf(p) === 0 ? "sold-out" : ""}`}>
            <Cover p={p} />
          </div>
          <ProductInfo p={p} platform={platform} />
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BuyBox p={p} platform={platform} />
        </div>
        <ActivationSteps platform={platform} />
      </div>

      <RelatedProducts p={p} />
    </div>
  );
}

"use client";

import Link from "next/link";
import { getProduct, products, productUrl } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { Cover } from "@/components/product/Cover";
import { PriceTag } from "@/components/product/PriceTag";

// Vitrina: un juego de PlayStation, uno de Xbox y uno de Switch
const firstOf = (slug) => products.find((p) => p.platform === slug);
const showcase = [
  getProduct("dragon-ball-sparking-zero") ?? firstOf("ps5"),
  firstOf("xbox"),
  firstOf("nintendo"),
].filter(Boolean);

export function Hero() {
  const { user } = useStore();
  const { products: live, getProduct: live1, stockOf, loaded } = useCatalog();
  // Precios y portadas al día con lo que se edite en el panel admin
  const shelf = showcase.map((p) => (loaded ? live1(p.id) : p)).filter(Boolean); // sin los juegos eliminados

  return (
    <section className="relative overflow-hidden">
      <div className="wrap grid items-center gap-12 pb-20 pt-12 md:pt-16 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_1.1fr] lg:pb-16">
        <div>
          <h1 className="font-display text-[clamp(3.25rem,9vw,7.25rem)] font-extrabold leading-[.88] tracking-[-.035em] font-stretch-semi-condensed">
            Jugá hoy.
            <br />
            Pagá en bolivianos.
          </h1>
          <p className="mt-7 max-w-[34rem] text-lg text-muted md:text-xl">
            Juegos digitales originales para PlayStation, Xbox y Nintendo Switch. Te enviamos la cuenta por email
            y descargás el juego en tu consola.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/juegos" className="btn btn-primary btn-lg">Ver los {live.length} juegos</Link>
            {!user && <Link href="/registro" className="btn btn-ghost btn-lg">Crear cuenta</Link>}
          </div>
        </div>

        {/* La vitrina: las cajas caen sobre el estante y la etiqueta se balancea */}
        <div className="relative">
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-4 px-1">
            {shelf.map((p, i) => (
              <Link
                key={p.id}
                href={productUrl(p)}
                aria-label={`Ver ${p.title}`}
                className="drop-in block aspect-[27/32] overflow-hidden rounded-t-lg"
                style={{ animationDelay: `${150 + i * 160}ms` }}
              >
                <div className={`h-full w-full ${stockOf(p) === 0 ? "sold-out" : ""}`}>
                  <Cover p={p} eager />
                </div>
              </Link>
            ))}
          </div>
          <div className="shelf !h-5" />
          <div className="grid grid-cols-3 gap-2 px-3 sm:gap-4">
            {shelf.map((p, i) => (
              <PriceTag
                key={p.id}
                price={p.price}
                oldPrice={p.oldPrice}
                size="text-lg sm:text-2xl"
                className={`swing-in justify-self-start ${stockOf(p) === 0 ? "tag-off" : ""}`}
                style={{ animationDelay: `${450 + i * 160}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { getProduct, products } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { FeaturedCard } from "@/components/product/FeaturedCard";
import { HeroStats } from "@/components/sections/HeroStats";

const featured = getProduct("dragon-ball-sparking-zero") ?? products[0];

export function Hero() {
  const { user } = useStore();

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ background: "radial-gradient(60% 70% at 85% 30%, rgba(200,245,58,.16), transparent 70%)" }}
      />
      <div className="wrap relative grid min-h-[calc(100svh-4rem)] items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" /> Juegos originales con garantía
          </p>
          <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Juegos digitales para <span className="text-accent">PlayStation, Xbox y Switch</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-muted">
            Juegos originales en versión digital, con precios en bolivianos. Pagás, recibís tu cuenta y jugás hoy.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/juegos" className="btn btn-primary btn-lg">Ver juegos</Link>
            {!user && <Link href="/registro" className="btn btn-ghost btn-lg">Crear cuenta gratis</Link>}
          </div>
          <HeroStats />
        </div>
        <FeaturedCard p={featured} />
      </div>
    </section>
  );
}

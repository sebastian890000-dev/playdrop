"use client";

import { useState } from "react";

export function Newsletter() {
  const [sent, setSent] = useState(false);

  return (
    <section className="pb-4 pt-8">
      <div className="wrap">
        <div className="grid gap-8 rounded-3xl bg-fg p-8 text-panel md:grid-cols-[1fr_auto] md:items-center md:p-12">
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-none tracking-tight font-stretch-semi-condensed md:text-5xl">
              Ofertas cada viernes
            </h2>
            <p className="mt-3 text-panel/70">Un email por semana con los juegos rebajados. Te podés dar de baja cuando quieras.</p>
          </div>
          {sent ? (
            <p role="status" className="text-lg font-semibold text-tag">Listo, te llega el primero este viernes.</p>
          ) : (
            <form
              className="flex w-full flex-col gap-2 sm:flex-row md:w-auto"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <input
                type="email"
                required
                placeholder="tu@email.com"
                aria-label="Tu email"
                className="h-13 flex-1 rounded-full bg-panel px-5 text-fg outline-none placeholder:text-muted md:w-80"
              />
              <button className="btn btn-lg bg-tag text-fg hover:bg-white">Suscribirme</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

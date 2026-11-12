"use client";

export function Newsletter() {
  return (
    <section className="py-20">
      <div className="wrap">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent p-8 text-ink md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Ofertas de claves cada viernes</h2>
            <p className="mt-2 opacity-80">Un email por semana con los mejores descuentos.</p>
          </div>
          <form
            className="flex w-full gap-2 md:w-auto"
            onSubmit={(e) => {
              e.preventDefault();
              e.currentTarget.reset();
            }}
          >
            <input
              type="email"
              required
              placeholder="tu@email.com"
              aria-label="Email"
              className="h-12 flex-1 rounded-lg bg-ink px-4 text-fg outline-none md:w-72"
            />
            <button className="btn btn-lg bg-ink text-fg">Suscribirme</button>
          </form>
        </div>
      </div>
    </section>
  );
}

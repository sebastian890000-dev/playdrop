export function ProductInfo({ p, platform }) {
  const facts = [
    ["Plataforma", platform.name],
    ["Género", p.genre],
    ["Formato", "Digital"],
    ["Tipo", p.kind === "giftcard" ? "Código de saldo" : "Cuenta principal"],
  ];

  return (
    <div>
      <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">{p.title}</h1>
      <p className="mt-2 text-muted">{p.rating ? `★ ${p.rating} · ` : ""}{platform.name} · {p.genre}</p>
      <p className="mt-6 text-lg leading-relaxed">{p.description}</p>
      <dl className="mt-8 grid grid-cols-2 gap-4">
        {facts.map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line bg-panel p-4">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ActivationSteps({ platform }) {
  const steps = [
    "Completá la compra y revisá tu email o tu biblioteca en PlayDrop.",
    platform.activation,
    "Listo: el juego queda en tu cuenta para descargar.",
  ];

  return (
    <section>
      <h2 className="font-display text-2xl font-bold">Cómo activar tu clave de {platform.name}</h2>
      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-4 rounded-lg border border-line bg-panel p-4">
            <span className="font-display text-xl font-bold text-accent">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

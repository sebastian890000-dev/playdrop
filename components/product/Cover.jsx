// Portada del producto, desde public/juegos/
export function Cover({ p, eager = false }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={p.image}
      alt={p.title}
      loading={eager ? "eager" : "lazy"}
      className="h-full w-full bg-panel object-cover"
    />
  );
}

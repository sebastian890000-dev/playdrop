import { money } from "@/lib/products";

// Etiqueta amarilla de góndola. Cuelga debajo del estante.
export function PriceTag({ price, oldPrice, size = "text-xl", className = "", style }) {
  return (
    <p className={`tag ${className}`} style={style}>
      {oldPrice && (
        <s className="num text-xs font-medium opacity-70">
          <span className="sr-only">Antes </span>{money(oldPrice)}
        </s>
      )}
      <span className={`num font-extrabold tracking-tight ${size}`}>
        {oldPrice && <span className="sr-only">Ahora </span>}
        {money(price)}
      </span>
    </p>
  );
}

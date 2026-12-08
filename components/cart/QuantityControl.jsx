export function QuantityControl({ qty, max = Infinity, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <button className="qty" onClick={() => onChange(qty - 1)} aria-label="Restar">−</button>
      <span className="num w-6 text-center text-sm">{qty}</span>
      <button
        className="qty disabled:cursor-not-allowed disabled:opacity-40"
        onClick={() => onChange(qty + 1)}
        disabled={qty >= max}
        aria-label="Sumar"
      >
        +
      </button>
    </div>
  );
}

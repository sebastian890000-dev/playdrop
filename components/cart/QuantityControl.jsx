export function QuantityControl({ qty, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <button className="qty" onClick={() => onChange(qty - 1)} aria-label="Restar">−</button>
      <span className="w-6 text-center text-sm">{qty}</span>
      <button className="qty" onClick={() => onChange(qty + 1)} aria-label="Sumar">+</button>
    </div>
  );
}

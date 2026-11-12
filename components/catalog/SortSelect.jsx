"use client";

export const sorters = {
  relevancia: () => 0,
  "precio-asc": (a, b) => a.price - b.price,
  "precio-desc": (a, b) => b.price - a.price,
  az: (a, b) => a.title.localeCompare(b.title, "es"),
};

const options = [
  ["relevancia", "Relevancia"],
  ["precio-asc", "Precio: menor a mayor"],
  ["precio-desc", "Precio: mayor a menor"],
  ["az", "Nombre: A a Z"],
];

export function SortSelect({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 rounded-lg border border-line bg-panel px-3 text-sm outline-none focus:border-accent"
      aria-label="Ordenar por"
    >
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );
}

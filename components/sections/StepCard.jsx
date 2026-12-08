// Un paso de la compra. La línea une cada número con el siguiente.
export function StepCard({ number, title, text, last }) {
  return (
    <li className="relative">
      <div className="flex items-center gap-4">
        <span className="num grid h-12 w-12 shrink-0 place-items-center rounded-full bg-fg font-display text-xl font-extrabold text-panel">
          {number}
        </span>
        {!last && <span aria-hidden className="hidden h-[2px] flex-1 bg-line md:block" />}
      </div>
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      <p className="mt-1.5 max-w-xs text-muted">{text}</p>
    </li>
  );
}

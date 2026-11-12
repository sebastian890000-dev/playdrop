import Link from "next/link";

// items: [{ label, href }]; el último es la página actual (sin link)
export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Ruta" className="mb-6 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link href="/" className="hover:text-fg">Inicio</Link></li>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            <span aria-hidden>/</span>
            {it.href && i < items.length - 1 ? (
              <Link href={it.href} className="hover:text-fg">{it.label}</Link>
            ) : (
              <span className="text-fg" aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

import Link from "next/link";
import { platforms } from "@/lib/products";
import { Logo } from "@/components/ui/Logo";

const columns = [
  { title: "Consolas", links: platforms.map((p) => ({ label: p.name, href: `/plataforma/${p.slug}` })) },
  {
    title: "Tienda",
    links: [
      { label: "Todos los juegos", href: "/juegos" },
      { label: "Tarjetas regalo", href: "/tarjetas-regalo" },
      { label: "Cómo comprar", href: "/#como-funciona" },
      { label: "Calificar la tienda", href: "/calificar" },
    ],
  },
  {
    title: "Tu cuenta",
    links: [
      { label: "Iniciar sesión", href: "/login" },
      { label: "Crear cuenta", href: "/registro" },
      { label: "Mis compras", href: "/mis-compras" },
      { label: "Carrito", href: "/carrito" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">
            Juegos digitales originales con precios en bolivianos. Proyecto académico.
          </p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="font-bold">{c.title}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-draw hover:text-fg">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}

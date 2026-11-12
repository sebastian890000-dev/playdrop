"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { platforms } from "@/lib/products";

export const navLinks = [
  // En el menú usamos el nombre corto (PS5, Xbox...) para que entre en una línea
  ...platforms.map((p) => ({ label: p.short, href: `/plataforma/${p.slug}` })),
  { label: "Todos los juegos", href: "/juegos" },
  { label: "Tarjetas regalo", href: "/tarjetas-regalo" },
];

export function NavLinks({ className = "" }) {
  const pathname = usePathname();
  return (
    <nav className={`items-center gap-5 whitespace-nowrap text-sm text-muted ${className}`}>
      {navLinks.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`link-draw hover:text-fg ${pathname === l.href ? "text-fg" : ""}`}
          aria-current={pathname === l.href ? "page" : undefined}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

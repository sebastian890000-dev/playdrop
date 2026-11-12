import Link from "next/link";
import { platforms } from "@/lib/products";

export function PlatformTabs({ current }) {
  return (
    <nav aria-label="Plataformas" className="mb-8 flex flex-wrap gap-2">
      {platforms.map((p) => (
        <Link
          key={p.slug}
          href={`/plataforma/${p.slug}`}
          aria-current={current === p.slug ? "page" : undefined}
          className={`btn !h-9 text-sm ${current === p.slug ? "btn-primary" : "btn-ghost"}`}
        >
          {p.name}
        </Link>
      ))}
    </nav>
  );
}

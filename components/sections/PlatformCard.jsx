import Link from "next/link";
import { platformColor } from "@/lib/products";

// Cada consola con su propio color, el mismo de las cajas
export function PlatformCard({ slug, name, short, count }) {
  return (
    <Link
      href={`/plataforma/${slug}`}
      className={`group flex min-h-36 flex-col justify-between p-5 text-white md:min-h-44 md:p-7 ${platformColor[slug]}`}
    >
      <span className="font-display text-5xl font-extrabold leading-none tracking-tight font-stretch-semi-condensed transition-transform duration-200 group-hover:translate-x-1 md:text-6xl">
        {short}
      </span>
      <span className="mt-4 text-sm text-white/80">
        <span className="sr-only">{name}: </span>
        <span className="num font-semibold text-white">{count}</span> juegos
      </span>
    </Link>
  );
}

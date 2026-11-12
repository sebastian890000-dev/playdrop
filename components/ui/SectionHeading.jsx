import Link from "next/link";

export function SectionHeading({ title, subtitle, href, cta = "Ver todo" }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-4xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="link-draw text-sm font-semibold text-accent">
          {cta} →
        </Link>
      )}
    </div>
  );
}

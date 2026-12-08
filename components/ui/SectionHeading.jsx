import Link from "next/link";

export function SectionHeading({ title, subtitle, href, cta = "Ver todo" }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        <h2 className="font-display text-4xl font-extrabold leading-none tracking-tight font-stretch-semi-condensed md:text-5xl">
          {title}
        </h2>
        {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="link-draw pb-1 font-semibold text-accent">
          {cta}
        </Link>
      )}
    </div>
  );
}

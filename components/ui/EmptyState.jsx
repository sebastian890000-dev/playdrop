import Link from "next/link";

export function EmptyState({ title, text, href, cta }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line px-6 py-16 text-center">
      <p className="font-display text-xl font-bold">{title}</p>
      {text && <p className="text-muted">{text}</p>}
      {href && <Link href={href} className="btn btn-primary mt-4">{cta}</Link>}
    </div>
  );
}

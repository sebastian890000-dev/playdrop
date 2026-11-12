import Link from "next/link";

export function PlatformCard({ slug, name, count }) {
  return (
    <Link
      href={`/plataforma/${slug}`}
      className="card flex h-40 flex-col justify-between rounded-xl border border-line bg-panel p-6"
    >
      <span className="font-display text-2xl font-bold">{name}</span>
      <span className="flex items-center justify-between text-sm text-muted">
        {count} juegos <span className="text-accent">→</span>
      </span>
    </Link>
  );
}

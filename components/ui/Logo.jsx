import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-xl font-bold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-ink">▼</span>
      PlayDrop
    </Link>
  );
}

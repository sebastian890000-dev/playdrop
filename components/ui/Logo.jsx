import Link from "next/link";

// La marca es una etiqueta de precio, como las del estante
export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 font-display text-[1.35rem] font-extrabold tracking-tight font-stretch-semi-condensed">
      <span aria-hidden className="tag !px-0 !py-0 h-6 w-8" />
      PlayDrop
    </Link>
  );
}

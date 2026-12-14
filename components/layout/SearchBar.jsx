"use client";

import { useRouter } from "next/navigation";

export function SearchBar({ className = "ml-auto hidden md:block", onSearch }) {
  const router = useRouter();

  const submit = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    if (!q) return;
    router.push(`/buscar?q=${encodeURIComponent(q)}`);
    if (onSearch) onSearch();
  };

  return (
    <form className={className} role="search" onSubmit={submit}>
      <input
        name="q"
        type="search"
        placeholder="Buscar juegos o claves…"
        aria-label="Buscar"
        className="h-10 w-full rounded-lg border border-line bg-panel px-3 text-sm outline-none placeholder:text-muted focus:border-accent md:w-56 lg:w-64 xl:w-44 2xl:w-64"
      />
    </form>
  );
}

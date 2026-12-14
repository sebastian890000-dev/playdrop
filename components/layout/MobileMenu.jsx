"use client";

import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { navLinks } from "@/components/layout/NavLinks";
import { SearchBar } from "@/components/layout/SearchBar";
import { AuthButtons } from "@/components/auth/AuthButtons";
import { isAdmin } from "@/lib/admin";

export function MobileMenu({ onClose }) {
  const { user } = useStore();

  return (
    <div className="border-t border-line bg-ink xl:hidden">
      <div className="wrap flex flex-col gap-1 py-4">
        <SearchBar className="mb-2 md:hidden" onSearch={onClose} />
        {navLinks.map((l) => (
          <Link key={l.href} href={l.href} onClick={onClose} className="rounded-md px-2 py-3 hover:bg-panel">
            {l.label}
          </Link>
        ))}
        {isAdmin(user) && (
          <Link href="/admin" onClick={onClose} className="rounded-md px-2 py-3 font-semibold hover:bg-panel">Panel admin</Link>
        )}
        {user && !isAdmin(user) && (
          <Link href="/mis-compras" onClick={onClose} className="rounded-md px-2 py-3 font-semibold hover:bg-panel">Mis compras</Link>
        )}
        <Link href="/calificar" onClick={onClose} className="rounded-md px-2 py-3 hover:bg-panel">Calificar la tienda</Link>
        {!user && <AuthButtons className="mt-2 grid grid-cols-2 sm:hidden" onClick={onClose} />}
      </div>
    </div>
  );
}

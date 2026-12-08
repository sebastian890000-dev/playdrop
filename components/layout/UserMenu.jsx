"use client";

import { useStore } from "@/components/StoreProvider";
import Link from "next/link";
import { AuthButtons } from "@/components/auth/AuthButtons";
import { isAdmin } from "@/lib/admin";

export function UserMenu() {
  const { user, setUser } = useStore();

  if (!user) return <AuthButtons className="hidden sm:flex" />;

  return (
    <div className="hidden items-center gap-3 sm:flex">
      <span className="hidden text-sm text-muted lg:inline">
        Hola, <b className="text-fg">{user.name}</b>
      </span>
      {isAdmin(user) ? (
        <Link href="/admin" className="btn btn-primary">Panel admin</Link>
      ) : (
        <Link href="/mis-compras" className="btn btn-ghost">Mis compras</Link>
      )}
      <button className="btn btn-ghost" onClick={() => setUser(null)}>Cerrar sesión</button>
    </div>
  );
}

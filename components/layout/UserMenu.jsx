"use client";

import { useStore } from "@/components/StoreProvider";
import { AuthButtons } from "@/components/auth/AuthButtons";

export function UserMenu() {
  const { user, setUser } = useStore();

  if (!user) return <AuthButtons className="hidden sm:flex" />;

  return (
    <div className="hidden items-center gap-3 sm:flex">
      <span className="text-sm text-muted">
        Hola, <b className="text-fg">{user.name}</b>
      </span>
      <button className="btn btn-ghost" onClick={() => setUser(null)}>Cerrar sesión</button>
    </div>
  );
}

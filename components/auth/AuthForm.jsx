"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";

// next: a dónde volver después de entrar (por ejemplo /carrito)
export function AuthForm({ register, next = "/" }) {
  const { setUser } = useStore();
  const router = useRouter();
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "");
    const password = String(f.get("password") || "");
    const name = String(f.get("name") || email.split("@")[0]);

    if (register && !name.trim()) return setError("Ingresá tu nombre.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Ingresá un email válido.");
    if (password.length < 6) return setError("La contraseña necesita al menos 6 caracteres.");

    // Demo: todavía no hay backend. Acá va la llamada a tu API de autenticación.
    setUser({ name, email });
    router.push(next);
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {register && <input name="name" placeholder="Nombre" className="field" autoComplete="name" />}
      <input name="email" type="email" placeholder="Email" className="field" autoComplete="email" />
      <input
        name="password"
        type="password"
        placeholder="Contraseña"
        className="field"
        autoComplete={register ? "new-password" : "current-password"}
      />
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
      <button className="btn btn-primary btn-lg w-full">{register ? "Crear cuenta" : "Iniciar sesión"}</button>
    </form>
  );
}

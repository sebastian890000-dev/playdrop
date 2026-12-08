"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

// Mensajes de Supabase Auth en castellano
const friendly = (msg = "") => {
  if (/invalid login credentials/i.test(msg)) return "El email (o usuario) o la contraseña no son correctos.";
  if (/already registered|already been registered/i.test(msg)) return "Ya hay una cuenta con ese email. Iniciá sesión.";
  if (/email not confirmed/i.test(msg)) return "Confirmá tu email con el enlace que te mandamos y volvé a intentar.";
  if (/signups? (are|is) (disabled|not allowed)/i.test(msg)) return "Por ahora no se pueden crear cuentas nuevas. Probá más tarde.";
  if (/logins are disabled/i.test(msg)) return "Por ahora no se puede iniciar sesión. Probá más tarde.";
  if (/rate limit/i.test(msg)) return "Hubo demasiados intentos. Esperá un minuto y probá de nuevo.";
  if (/fetch/i.test(msg)) return "No hay conexión con el servidor. Probá de nuevo.";
  return msg || "No se pudo completar. Probá de nuevo.";
};

// next: a dónde volver después de entrar (por ejemplo /carrito)
export function AuthForm({ register, next = "/" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    const f = new FormData(e.currentTarget);
    let email = String(f.get("email") || "").trim();
    const password = String(f.get("password") || "");
    const name = String(f.get("name") || "").trim();

    if (register && !name) return setError("Ingresá tu nombre.");
    if (password.length < 6) return setError("La contraseña necesita al menos 6 caracteres.");

    setBusy(true);
    try {
      if (register) {
        if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Ingresá un email válido.");
        const { data, error: err } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
        if (err) return setError(friendly(err.message));
        // Si el proyecto pide confirmar el email, todavía no hay sesión
        if (!data.session) return setInfo(`Te mandamos un email a ${email}. Confirmá la cuenta y después iniciá sesión.`);
        router.push(next);
        return;
      }

      // El administrador entra con su usuario ("pardo") en lugar del email
      if (!email.includes("@")) {
        const { data: adminEmail } = await supabase.rpc("login_email", { p_username: email });
        if (!adminEmail) return setError(friendly("Invalid login credentials"));
        email = adminEmail;
      }
      const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
      if (err) return setError(friendly(err.message));

      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
      router.push(profile?.role === "admin" && next === "/" ? "/admin" : next);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {register && <input name="name" placeholder="Nombre" aria-label="Nombre" className="field" autoComplete="name" />}
      <input
        name="email"
        type={register ? "email" : "text"}
        placeholder={register ? "Email" : "Email o usuario"}
        aria-label={register ? "Email" : "Email o usuario"}
        className="field"
        autoComplete={register ? "email" : "username"}
        autoCapitalize="none"
      />
      <div className="relative">
        <input
          name="password"
          type={showPassword ? "text" : "password"}
          placeholder="Contraseña"
          aria-label="Contraseña"
          className="field !pr-24"
          autoComplete={register ? "new-password" : "current-password"}
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          aria-pressed={showPassword}
          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute inset-y-1 right-1 rounded-md px-3 text-sm font-semibold text-muted hover:bg-ink hover:text-fg"
        >
          {showPassword ? "Ocultar" : "Mostrar"}
        </button>
      </div>
      {error && <p className="text-sm font-semibold text-accent" role="alert">{error}</p>}
      {info && <p className="text-sm font-semibold" role="status">{info}</p>}
      <button className="btn btn-primary btn-lg w-full disabled:opacity-60" disabled={busy}>
        {busy ? "Un momento…" : register ? "Crear cuenta" : "Iniciar sesión"}
      </button>
    </form>
  );
}

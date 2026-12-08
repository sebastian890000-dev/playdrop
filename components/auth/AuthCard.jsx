import { AuthTabs } from "@/components/auth/AuthTabs";
import { AuthForm } from "@/components/auth/AuthForm";

// Solo aceptamos rutas internas en ?next= para no redirigir a otros sitios
export const safeNext = (next) => (typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/");

export function AuthCard({ register, next }) {
  return (
    <div className="wrap grid place-items-center py-16">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-panel p-6">
        <AuthTabs mode={register ? "register" : "login"} next={next} />
        <h1 className="font-display text-2xl font-bold">{register ? "Creá tu cuenta" : "Bienvenido de vuelta"}</h1>
        <p className="mb-5 mt-1 text-sm text-muted">
          {register
            ? "Con una cuenta guardás tus compras y sus códigos. No hace falta para comprar."
            : "Entrá para ver tus compras y sus códigos."}
        </p>
        <AuthForm register={register} next={next} />
      </div>
    </div>
  );
}

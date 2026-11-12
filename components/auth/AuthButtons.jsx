import Link from "next/link";

export function AuthButtons({ className = "", onClick }) {
  return (
    <div className={`items-center gap-2 ${className}`}>
      <Link href="/login" className="btn btn-ghost" onClick={onClick}>Iniciar sesión</Link>
      <Link href="/registro" className="btn btn-primary" onClick={onClick}>Crear cuenta</Link>
    </div>
  );
}

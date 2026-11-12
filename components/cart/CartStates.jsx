import Link from "next/link";

export function CartEmpty({ onNavigate }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center text-muted">
      <p className="font-display text-xl font-bold text-fg">Tu carrito está vacío</p>
      <p className="text-sm">Agregá un juego o una tarjeta regalo.</p>
      <Link href="/juegos" className="btn btn-primary mt-4" onClick={onNavigate}>Ver juegos</Link>
    </div>
  );
}

export function CartSuccess({ email }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-panel p-12 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-accent text-2xl text-ink">✓</div>
      <p className="font-display text-2xl font-bold">¡Compra confirmada!</p>
      <p className="text-muted">Tus claves llegan a {email} en segundos.</p>
      <Link href="/" className="btn btn-ghost mt-4">Seguir comprando</Link>
    </div>
  );
}

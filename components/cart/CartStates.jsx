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

// Los códigos entregados. Se muestra después de que el "drop" se abre.
export function OrderCodes({ order, saved }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-6 md:p-8">
      <div className="text-center">
        <p className="font-display text-2xl font-bold">¡Listo! Ya es tuyo</p>
        <p className="text-muted">
          Pedido <span className="num font-semibold text-fg">{order.id}</span>
          {order.email ? `. También te lo enviamos a ${order.email}.` : "."}
        </p>
      </div>
      <ul className="mt-8 space-y-4">
        {order.items.map((i, idx) => (
          <li key={`${i.id}-${idx}`} className="rounded-xl border border-line p-4">
            <p className="font-semibold">{i.title}{i.qty > 1 ? ` × ${i.qty}` : ""}</p>
            {i.codes.length > 0 && (
              <ul className="mt-2 space-y-1">
                {i.codes.map((c) => (
                  <li key={c} className="num select-all rounded-md bg-ink px-3 py-2 font-mono text-sm tracking-wide">{c}</li>
                ))}
              </ul>
            )}
            {i.codes.length < i.qty && (
              <p className="mt-2 text-sm text-muted">
                {i.qty - i.codes.length === i.qty ? "El código" : `${i.qty - i.codes.length} código(s)`} te llega por email apenas esté disponible.
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-center text-sm text-muted">
        {saved ? "La compra quedó guardada en tu cuenta." : "Guardá estos códigos: compraste como invitado, así que no quedan en una cuenta."}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {saved && <Link href="/mis-compras" className="btn btn-primary">Ver mis compras</Link>}
        <Link href="/" className="btn btn-ghost">Seguir comprando</Link>
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { money } from "@/lib/products";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { PaymentMethods } from "@/components/cart/PaymentMethods";
import { DropReveal } from "@/components/cart/DropReveal";
import { CartEmpty, OrderCodes } from "@/components/cart/CartStates";

// Flujo: carrito → método de pago → el "drop" cae y aparecen los códigos.
export function CartView() {
  const { ready, lines, user, clear } = useStore();
  const { recordOrder, stockOf } = useCatalog();
  const [step, setStep] = useState("cart"); // cart | pay | done
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");

  // Un número de pedido estable para mostrar en el QR y usar en la venta
  const orderRef = useMemo(() => `PD-${Date.now().toString(36).toUpperCase()}`, [lines.length, step === "pay"]);

  if (!ready) return null;

  if (step === "done" && order) {
    return (
      <div className="mx-auto max-w-2xl">
        <DropReveal onOpen={() => setRevealed(true)} />
        <div className={`mt-6 transition-opacity duration-500 ${revealed ? "opacity-100" : "pointer-events-none opacity-0"}`} aria-live="polite">
          {revealed && <OrderCodes order={order} saved={Boolean(order.account)} />}
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return <div className="flex rounded-2xl border border-line"><CartEmpty /></div>;
  }

  const blocked = lines.some((l) => l.qty > stockOf(l.product));
  const total = lines.reduce((s, l) => s + l.qty * l.product.price, 0);
  const buyerEmail = user?.email || email;

  const goToPay = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(buyerEmail)) return setError("Ingresá un email válido para recibir tus códigos.");
    setError("");
    setStep("pay");
  };

  const pay = async () => {
    // Demo: no se cobra de verdad. Acá va la pasarela (tarjeta) o el QR del banco.
    // La base toma los códigos y guarda el pedido (en tu cuenta si iniciaste sesión).
    const result = await recordOrder(lines, { email: buyerEmail, id: orderRef });
    if (result.error) {
      setError(result.error);
      setStep("cart");
      return;
    }
    clear();
    setOrder(result);
    setStep("done");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-5 rounded-2xl border border-line bg-panel p-6">
        {lines.map((line) => <CartItem key={line.id} line={line} />)}
      </ul>

      <CartSummary className="h-fit rounded-2xl border border-line bg-panel p-6 lg:sticky lg:top-24">
        {step === "pay" ? (
          <PaymentMethods total={total} orderRef={orderRef} onBack={() => setStep("cart")} onPay={pay} />
        ) : (
          <form onSubmit={goToPay} className="space-y-3" noValidate>
            {user?.email ? (
              <p className="text-sm text-muted">
                Los códigos llegan a <b className="text-fg">{user.email}</b> y quedan guardados en tus compras.
              </p>
            ) : (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Email para recibir los códigos</span>
                <input name="email" type="email" className="field" placeholder="tu@email.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </label>
            )}
            {error && <p className="text-sm font-semibold text-accent" role="alert">{error}</p>}
            <button className="btn btn-primary btn-lg w-full disabled:cursor-not-allowed disabled:opacity-50" disabled={blocked}>
              Continuar al pago · {money(total)}
            </button>
            {blocked && <p className="text-sm text-accent">Hay juegos sin stock suficiente en el carrito.</p>}
            {!user && (
              <p className="text-center text-sm text-muted">
                ¿Querés guardar tus compras?{" "}
                <Link href="/login?next=/carrito" className="font-semibold text-accent">Iniciá sesión</Link> o{" "}
                <Link href="/registro?next=/carrito" className="font-semibold text-accent">creá una cuenta</Link>.
              </p>
            )}
          </form>
        )}
      </CartSummary>
    </div>
  );
}

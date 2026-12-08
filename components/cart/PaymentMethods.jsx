"use client";

import { useState } from "react";
import { money } from "@/lib/products";
import { DemoQR } from "@/components/cart/DemoQR";

// Deja solo dígitos y los agrupa de a 4 para que se lea como una tarjeta
const groupCard = (v) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const groupExpiry = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

// Elige cómo pagar. Es una demo: no se cobra de verdad, cualquier dato avanza.
// Cuando conectes un backend, acá va la pasarela (tarjeta) o el QR de tu banco.
export function PaymentMethods({ total, orderRef, onBack, onPay }) {
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvc: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (how) => {
    setBusy(true);
    await onPay(how);
    setBusy(false);
  };

  const set = (patch) => setCard((c) => ({ ...c, ...patch }));
  const cardReady = card.number.replace(/\s/g, "").length >= 15 && card.name.trim() && card.expiry.length === 5 && card.cvc.length >= 3;

  const tabs = [
    { id: "card", label: "Tarjeta" },
    { id: "qr", label: "Pago con QR" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMethod(t.id)}
            aria-pressed={method === t.id}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${method === t.id ? "bg-panel text-fg shadow-sm" : "text-muted hover:text-fg"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {method === "card" ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit("card");
          }}
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Número de tarjeta</span>
            <input
              className="field num font-mono"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="4242 4242 4242 4242"
              value={card.number}
              onChange={(e) => set({ number: groupCard(e.target.value) })}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Nombre en la tarjeta</span>
            <input className="field" autoComplete="cc-name" placeholder="Como figura en la tarjeta" value={card.name} onChange={(e) => set({ name: e.target.value })} required />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Vencimiento</span>
              <input className="field num font-mono" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/AA" value={card.expiry} onChange={(e) => set({ expiry: groupExpiry(e.target.value) })} required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">CVC</span>
              <input className="field num font-mono" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} value={card.cvc} onChange={(e) => set({ cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} required />
            </label>
          </div>
          <button className="btn btn-primary btn-lg w-full disabled:cursor-not-allowed disabled:opacity-50" disabled={!cardReady || busy}>
            {busy ? "Procesando…" : `Pagar ${money(total)}`}
          </button>
          <p className="text-center text-xs text-muted">Demo: no se cobra ninguna tarjeta. Usá datos de prueba.</p>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-white p-4">
            <DemoQR value={`PLAYDROP|${orderRef}|BOB|${total}`} className="mx-auto h-48 w-48" />
          </div>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Monto</dt><dd className="num font-bold">{money(total)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Motivo</dt><dd className="font-semibold">Pedido {orderRef}</dd></div>
          </dl>
          <p className="text-sm text-muted">
            Escaneá el QR con la app de tu banco y confirmá el pago. Cuando lo tengas listo, tocá el botón.
          </p>
          <button type="button" className="btn btn-primary btn-lg w-full disabled:opacity-60" disabled={busy} onClick={() => submit("qr")}>
            {busy ? "Procesando…" : "Ya pagué con QR"}
          </button>
          <p className="text-center text-xs text-muted">Demo: este QR es de ejemplo y no cobra. Para cobrar de verdad hace falta el QR de tu banco.</p>
        </div>
      )}

      <button type="button" className="text-sm text-muted hover:text-fg" onClick={onBack}>← Volver al carrito</button>
    </div>
  );
}

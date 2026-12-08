"use client";

import { useState } from "react";

// Reponer stock: suma códigos nuevos a todos los juegos de una vez
export function TestTools({ restockAll, notify }) {
  const [codes, setCodes] = useState(20);
  const [busy, setBusy] = useState(false);

  const restock = async () => {
    setBusy(true);
    const result = await restockAll(Math.min(200, Math.max(1, Number(codes) || 0)));
    setBusy(false);
    notify(result.error ?? `Se agregaron ${result.count} códigos`);
  };

  return (
    <section aria-labelledby="tools-title" className="rounded-xl border border-line bg-panel p-5">
      <h2 id="tools-title" className="font-bold">Reponer stock</h2>
      <p className="mt-1 text-sm text-muted">Sumá la misma cantidad de códigos nuevos a cada juego.</p>
      <div className="mt-4 flex items-center gap-2">
        <label htmlFor="restock-n" className="sr-only">Códigos por juego</label>
        <input id="restock-n" type="number" min="1" max="200" value={codes} onChange={(e) => setCodes(e.target.value)} className="field num !h-10 !w-20" />
        <button className="btn btn-ghost disabled:opacity-60" disabled={busy} onClick={restock}>
          {busy ? "Agregando…" : "Agregar códigos a cada juego"}
        </button>
      </div>
    </section>
  );
}

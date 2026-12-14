"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Stars } from "@/components/reviews/StarInput";

const dateFormat = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short", year: "numeric" });

// CSV con punto y coma: Excel en castellano lo abre en columnas sin pasos extra
function toCsv(rows) {
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = ["Fecha", "Nombre", "Apellido", "Estrellas", "Comentario"];
  const lines = rows.map((r) =>
    [new Date(r.created_at).toLocaleString("es-BO"), r.first_name, r.last_name, r.rating, r.comment].map(cell).join(";")
  );
  return "﻿" + [header.map(cell).join(";"), ...lines].join("\r\n"); // ﻿: tildes bien en Excel
}

function download(rows) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `calificaciones-playdrop-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function EditRow({ review, onCancel, onSaved }) {
  const [form, setForm] = useState({
    first_name: review.first_name,
    last_name: review.last_name,
    rating: review.rating,
    comment: review.comment ?? "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = async (e) => {
    e.preventDefault();
    if (!form.first_name.trim() || !form.last_name.trim()) return setError("Completá el nombre y el apellido.");
    setBusy(true);
    const { error: err } = await supabase
      .from("reviews")
      .update({
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        rating: Number(form.rating),
        comment: form.comment.trim() || null,
      })
      .eq("id", review.id);
    setBusy(false);
    if (err) return setError(err.code === "23505" ? err.message : "No se pudo guardar. Probá de nuevo.");
    onSaved();
  };

  return (
    <li className="rounded-xl border-2 border-fg bg-panel p-4">
      <form onSubmit={save} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold">Nombre</span>
          <input className="field !h-10" value={form.first_name} onChange={(e) => set({ first_name: e.target.value })} maxLength={40} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold">Apellido</span>
          <input className="field !h-10" value={form.last_name} onChange={(e) => set({ last_name: e.target.value })} maxLength={40} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold">Estrellas</span>
          <select className="field !h-10 !w-auto" value={form.rating} onChange={(e) => set({ rating: e.target.value })}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="block text-sm sm:col-span-3">
          <span className="mb-1 block font-semibold">Comentario</span>
          <textarea className="field !h-20 py-2" value={form.comment} onChange={(e) => set({ comment: e.target.value })} maxLength={500} />
        </label>
        {error && <p className="text-sm font-semibold text-accent sm:col-span-3" role="alert">{error}</p>}
        <div className="flex gap-2 sm:col-span-3">
          <button className="btn btn-primary disabled:opacity-60" disabled={busy}>{busy ? "Guardando…" : "Guardar cambios"}</button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
        </div>
      </form>
    </li>
  );
}

// Calificaciones de la tienda: el admin las ve completas, las edita, las borra y las descarga
export function ReviewsAdmin({ notify }) {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_reviews");
    if (error) return setStatus("error");
    setRows(data);
    setStatus("ready");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (id) => {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    setConfirming(null);
    if (error) return notify("No se pudo eliminar la calificación");
    notify("Calificación eliminada");
    load();
  };

  return (
    <section aria-labelledby="reviews-admin-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="reviews-admin-title" className="font-display text-2xl font-extrabold tracking-tight">Calificaciones</h2>
          <p className="text-sm text-muted">
            {status === "ready" ? `${rows.length} ${rows.length === 1 ? "calificación" : "calificaciones"}` : " "}
          </p>
        </div>
        <button className="btn btn-ghost disabled:opacity-50" onClick={() => download(rows)} disabled={!rows.length}>
          Descargar CSV
        </button>
      </div>

      {status === "loading" && <p className="text-muted">Cargando calificaciones…</p>}
      {status === "error" && (
        <p className="rounded-xl border border-dashed border-line px-5 py-6 text-muted">
          No se pudieron cargar. Si todavía no corriste supabase/update-calificaciones-y-juegos.sql, corrélo en Supabase.
        </p>
      )}
      {status === "ready" && rows.length === 0 && (
        <p className="rounded-xl border border-dashed border-line px-5 py-6 text-muted">Todavía no hay calificaciones.</p>
      )}

      <ul className="space-y-3">
        {rows.map((r) =>
          editing === r.id ? (
            <EditRow
              key={r.id}
              review={r}
              onCancel={() => setEditing(null)}
              onSaved={() => {
                setEditing(null);
                notify("Calificación actualizada");
                load();
              }}
            />
          ) : (
            <li key={r.id} className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-line bg-panel p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-bold">
                    {r.first_name} {r.last_name || <span className="font-normal text-accent">(sin apellido)</span>}
                  </p>
                  <Stars value={r.rating} />
                  <p className="text-xs text-muted">{dateFormat.format(new Date(r.created_at))}</p>
                </div>
                {r.comment ? <p className="mt-1 text-muted">{r.comment}</p> : <p className="mt-1 text-sm italic text-muted">Sin comentario</p>}
              </div>
              {confirming === r.id ? (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">¿Eliminarla?</span>
                  <button className="btn !h-9 bg-accent px-3 text-sm text-white" onClick={() => remove(r.id)}>Sí, eliminar</button>
                  <button className="btn btn-ghost !h-9 px-3 text-sm" onClick={() => setConfirming(null)}>No</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button className="btn btn-ghost !h-9 px-3 text-sm" onClick={() => setEditing(r.id)} aria-label={`Editar la calificación de ${r.first_name}`}>
                    Editar
                  </button>
                  <button className="btn btn-ghost !h-9 px-3 text-sm hover:!border-accent hover:text-accent" onClick={() => setConfirming(r.id)} aria-label={`Eliminar la calificación de ${r.first_name}`}>
                    Eliminar
                  </button>
                </div>
              )}
            </li>
          )
        )}
      </ul>
    </section>
  );
}

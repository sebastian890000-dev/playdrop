"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { PhotoCarousel } from "@/components/reviews/PhotoCarousel";
import { StarInput, Stars } from "@/components/reviews/StarInput";

const dateFormat = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "long", year: "numeric" });

// Si todavía no se corrió supabase/reviews.sql, la tabla no existe
const missingTable = (error) => /does not exist|could not find the table|PGRST205|42P01/i.test(`${error?.code} ${error?.message}`);

export function ReviewsView() {
  const { user, notify } = useStore();
  const { products } = useCatalog();
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | missing | error
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error: err } = await supabase
      .from("reviews")
      .select("id, first_name, last_initial, rating, comment, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    if (err) return setStatus(missingTable(err) ? "missing" : "error");
    setReviews(data);
    setStatus("ready");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Si entró con su cuenta, el nombre ya viene puesto (la última palabra como apellido)
  useEffect(() => {
    if (!user?.name || firstName || lastName) return;
    const parts = user.name.trim().split(/\s+/);
    if (parts.length > 1) {
      setLastName(parts.pop());
      setFirstName(parts.join(" "));
    } else {
      setFirstName(parts[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!firstName.trim()) return setError("Escribí tu nombre.");
    if (!lastName.trim()) return setError("Escribí tu apellido.");
    if (!rating) return setError("Elegí cuántas estrellas le das, de 1 a 5.");
    setBusy(true);
    const { error: err } = await supabase
      .from("reviews")
      .insert({
        first_name: firstName.trim().slice(0, 40),
        last_name: lastName.trim().slice(0, 40),
        rating,
        comment: comment.trim() ? comment.trim().slice(0, 500) : null,
      });
    setBusy(false);
    if (err) {
      if (err.code === "23505") return setError(err.message); // ya votó alguien con ese apellido
      return setError(missingTable(err) ? "Las calificaciones todavía no están activadas en la base de datos." : "No se pudo enviar. Probá de nuevo.");
    }
    notify("¡Gracias por calificar!");
    setRating(0);
    setComment("");
    load();
  };

  // Fotos del carrusel: portadas de los juegos de la tienda
  const slides = products
    .filter((p) => p.image)
    .slice(0, 8)
    .map((p) => ({ src: p.image, alt: `Portada de ${p.title}`, caption: p.title }));

  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="space-y-12">
      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
        <PhotoCarousel slides={slides} />

        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-line bg-panel p-6 md:p-8" noValidate>
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-none tracking-tight font-stretch-semi-condensed">
              ¿Qué te pareció PlayDrop?
            </h2>
            <p className="mt-2 text-muted">Tu opinión nos ayuda a mejorar la tienda.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Nombre</span>
              <input className="field" value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={40} autoComplete="given-name" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Apellido</span>
              <input className="field" value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={40} autoComplete="family-name" />
            </label>
          </div>
          <p className="-mt-2 text-xs text-muted">Se permite una calificación por apellido. En la página se muestra solo la inicial del apellido.</p>
          <StarInput value={rating} onChange={setRating} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Comentario <span className="font-normal text-muted">(opcional)</span></span>
            <textarea className="field !h-24 py-2" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
          </label>
          {error && <p className="text-sm font-semibold text-accent" role="alert">{error}</p>}
          <button className="btn btn-primary btn-lg w-full disabled:opacity-60" disabled={busy || status === "missing"}>
            {busy ? "Enviando…" : "Enviar calificación"}
          </button>
          {status === "missing" && (
            <p className="text-sm text-muted">Las calificaciones se activan cuando se crea su tabla en la base de datos.</p>
          )}
        </form>
      </div>

      <section aria-labelledby="reviews-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="reviews-title" className="font-display text-3xl font-extrabold tracking-tight font-stretch-semi-condensed">
            Lo que dicen los clientes
          </h2>
          {reviews.length > 0 && (
            <p className="flex items-center gap-2">
              <span className="num text-2xl font-extrabold">{average.toFixed(1).replace(".", ",")}</span>
              <Stars value={average} size={20} />
              <span className="text-sm text-muted">
                {reviews.length} {reviews.length === 1 ? "calificación" : "calificaciones"}
              </span>
            </p>
          )}
        </div>

        {status === "loading" && <p className="mt-4 text-muted">Cargando calificaciones…</p>}
        {status === "error" && <p className="mt-4 text-muted">No se pudieron cargar las calificaciones. Probá recargar la página.</p>}
        {status !== "loading" && status !== "error" && reviews.length === 0 && (
          <p className="mt-4 rounded-xl border border-dashed border-line px-5 py-6 text-muted">
            Todavía no hay calificaciones. Dejá la primera con el formulario de arriba.
          </p>
        )}
        {reviews.length > 0 && (
          <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r) => (
              <li key={r.id} className="rounded-xl border border-line bg-panel p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold">{r.first_name}{r.last_initial ? ` ${r.last_initial}.` : ""}</p>
                  <Stars value={r.rating} />
                </div>
                {r.comment && <p className="mt-2 text-muted">{r.comment}</p>}
                <p className="mt-3 text-xs text-muted">{dateFormat.format(new Date(r.created_at))}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

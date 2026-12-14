"use client";

import { useState } from "react";
import { platforms } from "@/lib/products";
import { generateCodes, parseCodes } from "@/lib/codes";

const slugify = (s) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Achica la portada a 600 px de alto como máximo para que entre en el localStorage
function readCover(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 600 / img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen."));
    };
    img.src = url;
  });
}

function Field({ label, hint, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

// Formulario para agregar o editar un juego. game = null → juego nuevo.
export function GameForm({ game, codes, genres, takenCodes, existingIds, sold, onSave, onCancel, onDelete }) {
  const editing = Boolean(game);
  const [title, setTitle] = useState(game?.title ?? "");
  const [platform, setPlatform] = useState(game?.platform ?? platforms[0].slug);
  const [genre, setGenre] = useState(game?.genre ?? "");
  const [price, setPrice] = useState(game?.price ?? "");
  const [oldPrice, setOldPrice] = useState(game?.oldPrice ?? "");
  const [description, setDescription] = useState(game?.description ?? "");
  const [image, setImage] = useState(game?.image ?? "");
  const [codeText, setCodeText] = useState((codes ?? []).join("\n"));
  const [howMany, setHowMany] = useState(10);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const remove = async () => {
    setBusy(true);
    const result = await onDelete(game.id);
    setBusy(false);
    if (result?.error) {
      setError(result.error);
      setConfirmDelete(false);
    }
  };

  const list = parseCodes(codeText);
  const duplicates = list.filter((c, i) => list.indexOf(c) !== i || takenCodes.has(c));

  const generate = () => {
    const n = Math.min(500, Math.max(1, Number(howMany) || 0));
    const fresh = generateCodes(platform, n, new Set([...takenCodes, ...list]));
    setCodeText([...list, ...fresh].join("\n"));
  };

  const onImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImage(await readCover(file));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const p = Number(price);
    const old = oldPrice === "" ? null : Number(oldPrice);
    if (!title.trim()) return setError("Escribí el nombre del juego.");
    if (!genre.trim()) return setError("Escribí el género, por ejemplo Acción o Deportes.");
    if (!(p > 0)) return setError("El precio tiene que ser mayor a 0.");
    if (old !== null && !(old > p)) return setError("El precio anterior tiene que ser mayor al precio actual, o dejalo vacío.");
    if (duplicates.length) return setError(`Hay códigos repetidos: ${[...new Set(duplicates)].slice(0, 3).join(", ")}. Quitalos para guardar.`);

    let id = game?.id;
    if (!id) {
      const base = `${slugify(title)}-${platform}` || `juego-${platform}`;
      id = base;
      for (let i = 2; existingIds.has(id); i++) id = `${base}-${i}`;
    }

    const saved = {
      ...(game ?? { kind: "game", rating: null, custom: true }),
      id,
      title: title.trim(),
      platform,
      genre: genre.trim(),
      price: p,
      oldPrice: old ?? undefined,
      description: description.trim() || `${title.trim()} en versión digital original.`,
      image,
    };
    setBusy(true);
    const result = await onSave(saved, [...new Set(list)]);
    setBusy(false);
    if (result?.error) setError(result.error);
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-panel p-5 md:p-8" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-3xl font-extrabold tracking-tight font-stretch-semi-condensed">
          {editing ? `Editar ${game.title}` : "Agregar juego"}
        </h2>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Volver a la lista</button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <Field label="Nombre">
            <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus={!editing} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Consola">
              <select className="field" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                {platforms.map((pl) => <option key={pl.slug} value={pl.slug}>{pl.name}</option>)}
              </select>
            </Field>
            <Field label="Género">
              <input className="field" list="genres" value={genre} onChange={(e) => setGenre(e.target.value)} required />
              <datalist id="genres">
                {genres.map((g) => <option key={g} value={g} />)}
              </datalist>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Precio (Bs.)">
              <input className="field num" type="number" min="1" step="0.5" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} required />
            </Field>
            <Field label="Precio anterior (Bs.)" hint="Opcional. Si lo ponés, se muestra como oferta.">
              <input className="field num" type="number" min="1" step="0.5" inputMode="decimal" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} />
            </Field>
          </div>
          <Field label="Descripción" hint="Si la dejás vacía, se usa «Nombre en versión digital original».">
            <textarea className="field !h-24 py-2" value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div>
            <span className="mb-1.5 block text-sm font-semibold">Portada</span>
            <div className="flex items-center gap-4">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="Portada actual" className="h-24 w-[72px] rounded-md object-cover" />
              ) : (
                <span className="grid h-24 w-[72px] place-items-center rounded-md border border-dashed border-line text-xs text-muted">Sin imagen</span>
              )}
              <label className="btn btn-ghost cursor-pointer">
                {image ? "Cambiar imagen" : "Subir imagen"}
                <input type="file" accept="image/*" className="sr-only" onChange={onImage} />
              </label>
            </div>
          </div>
        </div>

        <div>
          <Field
            label="Códigos digitales"
            hint={`Uno por línea. Cada venta entrega un código y lo saca de esta lista.${sold ? ` Ya se vendieron ${sold}.` : ""}`}
          >
            <textarea
              className="field num !h-72 py-2 font-mono text-sm leading-6"
              value={codeText}
              onChange={(e) => setCodeText(e.target.value)}
              spellCheck={false}
              placeholder={"XXXX-XXXX-XXXX\nXXXX-XXXX-XXXX"}
            />
          </Field>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="how-many">Cantidad de códigos a generar</label>
            <input
              id="how-many"
              type="number"
              min="1"
              max="500"
              value={howMany}
              onChange={(e) => setHowMany(e.target.value)}
              className="field num !h-10 !w-20"
            />
            <button type="button" className="btn btn-ghost" onClick={generate}>Generar códigos aleatorios</button>
            {list.length > 0 && (
              <button type="button" className="text-sm text-muted hover:text-fg" onClick={() => setCodeText("")}>Borrar todos</button>
            )}
          </div>
          <p className="mt-3 text-sm" aria-live="polite">
            <b className="num">{list.length}</b> {list.length === 1 ? "código disponible" : "códigos disponibles"}
            {duplicates.length > 0 && <span className="text-accent">, {duplicates.length} repetidos</span>}
          </p>
        </div>
      </div>

      {error && <p className="mt-6 font-semibold text-accent" role="alert">{error}</p>}
      <div className="mt-6 flex gap-3 border-t border-line pt-6">
        <button className="btn btn-primary btn-lg disabled:opacity-60" disabled={busy}>
          {busy ? "Guardando…" : editing ? "Guardar cambios" : "Agregar juego"}
        </button>
        <button type="button" className="btn btn-ghost btn-lg" onClick={onCancel}>Cancelar</button>
        {editing && onDelete && !confirmDelete && (
          <button
            type="button"
            className="btn btn-ghost btn-lg ml-auto hover:!border-accent hover:text-accent"
            onClick={() => setConfirmDelete(true)}
          >
            Eliminar juego
          </button>
        )}
      </div>
      {editing && confirmDelete && (
        <div className="mt-4 rounded-xl border-2 border-accent p-4" role="alertdialog" aria-labelledby="delete-title">
          <p id="delete-title" className="font-bold">¿Eliminar {game.title}?</p>
          <p className="mt-1 text-sm text-muted">
            Deja de aparecer en la tienda y se borran sus {list.length} códigos sin vender. No se puede deshacer.
            {sold ? ` Sus ${sold} ventas quedan en el historial.` : ""}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="btn bg-accent text-white disabled:opacity-60" onClick={remove} disabled={busy}>
              {busy ? "Eliminando…" : "Sí, eliminar"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>No, volver</button>
          </div>
        </div>
      )}
    </form>
  );
}

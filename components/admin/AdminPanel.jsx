"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { useCatalog } from "@/components/CatalogProvider";
import { isAdmin } from "@/lib/admin";
import { AdminStats } from "@/components/admin/AdminStats";
import { GameTable } from "@/components/admin/GameTable";
import { GameForm } from "@/components/admin/GameForm";
import { TestTools } from "@/components/admin/TestTools";
import { ReviewsAdmin } from "@/components/admin/ReviewsAdmin";

export function AdminPanel() {
  const { ready, user, notify } = useStore();
  const catalog = useCatalog();
  const [editing, setEditing] = useState(null); // null = lista, "new" = juego nuevo, id = editar
  const [editCodes, setEditCodes] = useState(null); // códigos disponibles del juego que se edita

  // Los códigos solo los puede leer el admin: se piden al abrir el formulario
  useEffect(() => {
    setEditCodes(null);
    if (!editing) return;
    if (editing === "new") return setEditCodes([]);
    let active = true;
    catalog.loadCodes(editing).then((list) => active && setEditCodes(list));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing]);

  if (!ready || !catalog.loaded) return null;

  if (!isAdmin(user)) {
    return (
      <div className="wrap grid place-items-center py-24 text-center">
        <div className="max-w-sm">
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Panel de administración</h1>
          <p className="mt-2 text-muted">Entrá con tu usuario de administrador para ver y editar los juegos.</p>
          <Link href="/login?next=/admin" className="btn btn-primary btn-lg mt-6">Iniciar sesión</Link>
        </div>
      </div>
    );
  }

  const { products, orders, stock, sold, saveGame, deleteGame, getProduct, restockAll } = catalog;
  const genres = [...new Set(products.map((p) => p.genre))].sort();

  if (editing) {
    const game = editing === "new" ? null : getProduct(editing);
    if (!editCodes) return <p className="wrap py-10 text-muted">Cargando códigos…</p>;
    return (
      <div className="wrap py-10">
        <GameForm
          key={editing}
          game={game}
          codes={editCodes}
          genres={genres}
          takenCodes={new Set()}
          existingIds={new Set(catalog.allProducts.map((p) => p.id))}
          sold={game ? sold(game.id) : 0}
          onCancel={() => setEditing(null)}
          onDelete={async (id) => {
            const result = await deleteGame(id);
            if (result.ok) {
              notify(`${game.title} eliminado de la tienda`);
              setEditing(null);
            }
            return result;
          }}
          onSave={async (saved, list) => {
            const result = await saveGame(saved, list);
            if (result.ok) {
              notify(game ? "Cambios guardados" : `${saved.title} agregado a la tienda`);
              setEditing(null);
            }
            return result;
          }}
        />
      </div>
    );
  }

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-none tracking-tight font-stretch-semi-condensed md:text-5xl">
            Panel de administración
          </h1>
          <p className="mt-2 text-muted">Juegos, códigos digitales y ventas de la tienda.</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => setEditing("new")}>Agregar juego</button>
      </div>

      <div className="mt-8">
        <AdminStats orders={orders} products={products} stock={stock} />
      </div>

      <div className="mt-3">
        <TestTools restockAll={restockAll} notify={notify} />
      </div>

      <section className="mt-12" aria-labelledby="games-title">
        <h2 id="games-title" className="mb-4 font-display text-2xl font-extrabold tracking-tight">Juegos</h2>
        <GameTable products={products} stock={stock} sold={sold} onEdit={setEditing} />
      </section>

      <div className="mt-12">
        <ReviewsAdmin notify={notify} />
      </div>

      <p className="mt-8 text-sm text-muted">
        Los juegos, códigos y ventas se guardan en Supabase: se ven igual desde cualquier navegador o computadora.
      </p>
    </div>
  );
}

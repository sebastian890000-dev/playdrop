"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { allProducts as baseProducts } from "@/lib/products";
import { supabase } from "@/lib/supabase";

/*
  Catálogo, stock y ventas desde Supabase (ver supabase/schema.sql).
  Mientras carga se muestra el catálogo base de lib/catalog.json, así la
  página no queda vacía y el HTML del servidor coincide con el primer render.

    games        productos (lectura pública, solo el admin edita)
    game_stock() códigos disponibles por juego, sin mostrar los códigos
    units_sold() unidades vendidas por juego
    orders       cada cliente ve los suyos; el admin ve todos
    place_order  la compra: entrega los códigos dentro de la base
*/

const fromRow = (r) => ({
  id: r.id,
  title: r.title,
  kind: r.kind,
  platform: r.platform,
  genre: r.genre,
  price: Number(r.price),
  oldPrice: r.old_price == null ? undefined : Number(r.old_price),
  rating: r.rating,
  description: r.description,
  image: r.image,
  custom: r.custom,
});

const toRow = (p) => ({
  id: p.id,
  title: p.title,
  kind: p.kind ?? "game",
  platform: p.platform,
  genre: p.genre,
  price: p.price,
  old_price: p.oldPrice ?? null,
  rating: p.rating ?? null,
  description: p.description,
  image: p.image || null,
  custom: Boolean(p.custom),
});

const fromOrder = (o) => ({
  id: o.id,
  date: o.created_at,
  email: o.email,
  userId: o.user_id,
  account: Boolean(o.user_id),
  simulated: o.simulated,
  total: Number(o.total),
  items: (o.order_items ?? []).map((i) => ({
    id: i.game_id,
    title: i.title,
    platform: i.platform,
    kind: i.kind,
    qty: i.qty,
    price: Number(i.price),
    codes: i.codes ?? [],
  })),
});

// Los errores de las funciones SQL ya vienen en castellano; los de red no
const message = (error) =>
  error?.message?.includes("fetch") ? "No hay conexión con la base de datos. Probá de nuevo." : error?.message || "Algo salió mal.";

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [rows, setRows] = useState(null); // null = todavía no llegó la base
  const [stockMap, setStockMap] = useState({});
  const [soldMap, setSoldMap] = useState({});
  const [orders, setOrders] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const refreshCatalog = useCallback(async () => {
    const [games, stock, sold] = await Promise.all([
      supabase.from("games").select("*").order("custom", { ascending: false }).order("sort"),
      supabase.rpc("game_stock"),
      supabase.rpc("units_sold"),
    ]);
    if (!games.error) setRows(games.data.map(fromRow));
    if (!stock.error) setStockMap(Object.fromEntries(stock.data.map((s) => [s.game_id, s.available])));
    if (!sold.error) setSoldMap(Object.fromEntries(sold.data.map((s) => [s.game_id, s.units])));
    setLoaded(true);
  }, []);

  // Pedidos visibles para la sesión actual (RLS: los propios, o todos si es admin)
  const refreshOrders = useCallback(async () => {
    const { data: session } = await supabase.auth.getSession();
    if (!session.session) return setOrders([]);
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (!error) setOrders(data.map(fromOrder));
  }, []);

  useEffect(() => {
    refreshCatalog();
    refreshOrders();
    // Al entrar o salir de una cuenta cambian los pedidos que se pueden ver.
    // setTimeout: Supabase pide no llamar a la base dentro de este callback.
    const { data } = supabase.auth.onAuthStateChange(() => setTimeout(refreshOrders, 0));
    return () => data.subscription.unsubscribe();
  }, [refreshCatalog, refreshOrders]);

  const value = useMemo(() => {
    const all = rows ?? baseProducts;
    const products = all.filter((p) => p.kind === "game");
    const getProduct = (id) => all.find((p) => p.id === id);
    const refresh = () => Promise.all([refreshCatalog(), refreshOrders()]);

    // Unidades que se pueden vender. Hasta saber el stock no se marca nada como agotado.
    const stockOf = (p) => (p?.kind === "game" && loaded ? stockMap[p.id] ?? 0 : Infinity);

    // La compra la hace la base: toma los códigos y crea el pedido de una sola vez.
    const recordOrder = async (lines, { email, id } = {}) => {
      const { data, error } = await supabase.rpc("place_order", {
        p_items: lines.map((l) => ({ id: l.product.id, qty: l.qty })),
        p_email: email,
        p_order_id: id ?? null,
      });
      await refresh();
      if (error) return { error: message(error) };
      return { ...data, total: Number(data.total), items: data.items.map((i) => ({ ...i, price: Number(i.price) })) };
    };

    // ----- Panel admin -----

    const loadCodes = async (gameId) => {
      const { data } = await supabase.from("codes").select("code").eq("game_id", gameId).is("sold_at", null).order("id");
      return (data ?? []).map((c) => c.code);
    };

    const saveGame = async (game, availableCodes) => {
      const { error } = await supabase.from("games").upsert(toRow(game));
      if (error) return { error: message(error) };
      const codes = await supabase.rpc("set_game_codes", { p_game: game.id, p_codes: availableCodes });
      await refresh();
      if (codes.error) return { error: message(codes.error) };
      return { ok: true };
    };

    // Elimina el juego; sus códigos sin vender se borran y las ventas quedan en el historial
    const deleteGame = async (id) => {
      const { error } = await supabase.from("games").delete().eq("id", id);
      await refresh();
      if (error) {
        return { error: /foreign key|violates/i.test(error.message)
          ? "Falta correr supabase/update-calificaciones-y-juegos.sql en Supabase para poder eliminar juegos con ventas."
          : message(error) };
      }
      return { ok: true };
    };

    const restockAll = async (count) => {
      const { data, error } = await supabase.rpc("restock_all", { p_n: count });
      await refresh();
      return error ? { error: message(error) } : { count: data };
    };

    return {
      loaded,
      products,
      allProducts: all,
      getProduct,
      stock: (id) => stockMap[id] ?? 0,
      stockOf,
      sold: (id) => soldMap[id] ?? 0,
      orders,
      recordOrder,
      loadCodes,
      saveGame,
      deleteGame,
      restockAll,
    };
  }, [rows, stockMap, soldMap, orders, loaded, refreshCatalog, refreshOrders]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog fuera de CatalogProvider");
  return ctx;
}

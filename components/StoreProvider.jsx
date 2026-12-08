"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useCatalog } from "@/components/CatalogProvider";
import { supabase } from "@/lib/supabase";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { getProduct, stockOf } = useCatalog();
  const [lines, setLines] = useState([]); // [{ id, qty }]
  const [user, setUserState] = useState(null); // { id, name, email, role } | null
  const [cartReady, setCartReady] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const ready = cartReady && authReady; // ya se leyó el carrito y la sesión
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // El carrito sigue en el navegador: no hace falta guardarlo en la base
  useEffect(() => {
    try {
      const c = localStorage.getItem("pd-cart");
      if (c) setLines(JSON.parse(c));
    } catch {}
    setCartReady(true);
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    try { localStorage.setItem("pd-cart", JSON.stringify(lines)); } catch {}
  }, [lines, cartReady]);

  // La sesión la maneja Supabase Auth; el nombre y el rol salen de profiles
  useEffect(() => {
    const load = async (session) => {
      if (!session) {
        setUserState(null);
      } else {
        const { data: profile } = await supabase.from("profiles").select("name, role").eq("id", session.user.id).single();
        setUserState({
          id: session.user.id,
          email: session.user.email,
          name: profile?.name || session.user.email.split("@")[0],
          role: profile?.role ?? "customer",
        });
      }
      setAuthReady(true);
    };
    supabase.auth.getSession().then(({ data }) => load(data.session));
    // setTimeout: Supabase pide no llamar a la base dentro de este callback
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setTimeout(() => load(session), 0));
    return () => data.subscription.unsubscribe();
  }, []);

  // setUser(null) cierra la sesión
  const setUser = (u) => {
    if (!u) supabase.auth.signOut();
    setUserState(u);
  };

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2200);
  };

  const value = useMemo(() => {
    const full = lines
      .map((l) => ({ ...l, product: getProduct(l.id) }))
      .filter((l) => l.product);

    return {
      ready,
      lines: full,
      count: full.reduce((s, l) => s + l.qty, 0),
      total: full.reduce((s, l) => s + l.qty * l.product.price, 0),
      // No deja pasar del stock disponible (un código por unidad)
      add: (id, { silent = false } = {}) => {
        const p = getProduct(id);
        const inCart = lines.find((l) => l.id === id)?.qty ?? 0;
        if (!p || inCart >= stockOf(p)) {
          const name = p?.title ?? "Producto";
          flash(stockOf(p) === 0 ? `${name} está agotado` : `No quedan más códigos de ${name}`);
          return false;
        }
        setLines((ls) => {
          const found = ls.find((l) => l.id === id);
          return found
            ? ls.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
            : [...ls, { id, qty: 1 }];
        });
        if (!silent) flash(`${p.title} agregado al carrito`);
        return true;
      },
      setQty: (id, qty) =>
        setLines((ls) =>
          qty <= 0
            ? ls.filter((l) => l.id !== id)
            : ls.map((l) => (l.id === id ? { ...l, qty: Math.min(qty, stockOf(getProduct(id))) } : l))
        ),
      remove: (id) => setLines((ls) => ls.filter((l) => l.id !== id)),
      clear: () => setLines([]),
      cartOpen, setCartOpen, user, setUser, toast,
      notify: flash,
    };
  }, [lines, ready, cartOpen, user, toast, getProduct, stockOf]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fuera de StoreProvider");
  return ctx;
}

"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getProduct } from "@/lib/products";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [lines, setLines] = useState([]); // [{ id, qty }]
  const [user, setUserState] = useState(null); // { name, email } | null
  const [ready, setReady] = useState(false); // true cuando ya se leyó el localStorage
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Recuperar carrito y sesión guardados en el navegador
  useEffect(() => {
    try {
      const c = localStorage.getItem("pd-cart");
      if (c) setLines(JSON.parse(c));
      const u = localStorage.getItem("pd-user");
      if (u) setUserState(JSON.parse(u));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("pd-cart", JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const setUser = (u) => {
    setUserState(u);
    try {
      if (u) localStorage.setItem("pd-user", JSON.stringify(u));
      else localStorage.removeItem("pd-user");
    } catch {}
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
      add: (id, { silent = false } = {}) => {
        setLines((ls) => {
          const found = ls.find((l) => l.id === id);
          return found
            ? ls.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
            : [...ls, { id, qty: 1 }];
        });
        if (!silent) flash(`${getProduct(id)?.title ?? "Producto"} agregado al carrito`);
      },
      setQty: (id, qty) =>
        setLines((ls) =>
          qty <= 0 ? ls.filter((l) => l.id !== id) : ls.map((l) => (l.id === id ? { ...l, qty } : l))
        ),
      remove: (id) => setLines((ls) => ls.filter((l) => l.id !== id)),
      clear: () => setLines([]),
      cartOpen, setCartOpen, user, setUser, toast,
    };
  }, [lines, ready, cartOpen, user, toast]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore fuera de StoreProvider");
  return ctx;
}

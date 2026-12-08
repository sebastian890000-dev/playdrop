"use client";

import { useEffect, useRef, useState } from "react";

/*
  El "drop" de PlayDrop: una caja con paracaídas baja del cielo. Al hacer clic
  (o tocar) cae más rápido; al aterrizar se abre y aparecen los códigos.
  Si el usuario tiene activado "reducir movimiento", se abre al instante.
*/
export function DropReveal({ onOpen }) {
  const [phase, setPhase] = useState("fall"); // fall → open
  const [fast, setFast] = useState(false);
  const crate = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("open");
      onOpen?.();
    }
  }, [onOpen]);

  // Cuando la caja termina de bajar, se abre
  useEffect(() => {
    const el = crate.current;
    if (!el || phase !== "fall") return;
    const land = (e) => {
      if (e.animationName !== "pd-drop") return;
      setPhase("open");
      onOpen?.();
    };
    el.addEventListener("animationend", land);
    return () => el.removeEventListener("animationend", land);
  }, [phase, onOpen]);

  const hurry = () => phase === "fall" && setFast(true);

  return (
    <button
      type="button"
      onClick={hurry}
      aria-label={phase === "fall" ? "Tocá para que la caja caiga más rápido" : "La caja se abrió"}
      className="relative block h-72 w-full cursor-pointer overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-[#1a2350] to-[#141b3c] sm:h-80"
    >
      {/* cielo */}
      <span aria-hidden className="pointer-events-none absolute inset-0 opacity-70" style={{ background: "radial-gradient(60% 50% at 50% 120%, rgba(200,245,58,.12), transparent 70%)" }} />

      {phase === "fall" ? (
        <span ref={crate} className={`drop-rig ${fast ? "fast" : ""}`} aria-hidden>
          <Parachute />
          <Crate />
        </span>
      ) : (
        <span className="pd-landed absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden>
          <CrateOpen />
        </span>
      )}

      {phase === "fall" && (
        <span className="absolute inset-x-0 bottom-4 text-center text-sm font-semibold text-white/70">
          {fast ? "¡Allá va!" : "Tocá la caja para abrirla más rápido"}
        </span>
      )}
    </button>
  );
}

function Parachute() {
  return (
    <svg viewBox="0 0 120 80" className="pd-chute h-20 w-28" aria-hidden>
      <path d="M6 34 A54 54 0 0 1 114 34 Z" fill="var(--color-accent)" />
      <path d="M6 34 A54 54 0 0 1 114 34" fill="none" stroke="#141b3c" strokeWidth="1.5" opacity=".3" />
      <path d="M42 34 A54 54 0 0 1 60 8 L60 34 Z" fill="#141b3c" opacity=".12" />
      <path d="M78 34 A54 54 0 0 0 60 8 L60 34 Z" fill="#141b3c" opacity=".2" />
      <g stroke="#cbd1e0" strokeWidth="1">
        <line x1="8" y1="34" x2="48" y2="74" />
        <line x1="40" y1="34" x2="52" y2="74" />
        <line x1="80" y1="34" x2="68" y2="74" />
        <line x1="112" y1="34" x2="72" y2="74" />
      </g>
    </svg>
  );
}

function Crate() {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden>
      <rect x="6" y="18" width="52" height="40" rx="4" fill="#b9792e" />
      <rect x="6" y="18" width="52" height="12" rx="4" fill="#d8923d" />
      <path d="M6 30 H58 M20 30 V58 M44 30 V58" stroke="#8a5a1f" strokeWidth="2" />
      <text x="32" y="48" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff" fontFamily="system-ui">▼</text>
    </svg>
  );
}

// Caja abierta con la tapa levantada y un destello
function CrateOpen() {
  return (
    <svg viewBox="0 0 80 72" className="h-24 w-28" aria-hidden>
      <g className="pd-flash" style={{ transformOrigin: "40px 40px" }}>
        <circle cx="40" cy="36" r="30" fill="var(--color-accent)" opacity=".25" />
      </g>
      <rect x="12" y="34" width="56" height="34" rx="4" fill="#b9792e" />
      <rect x="12" y="34" width="56" height="10" rx="3" fill="#8a5a1f" />
      <path d="M12 44 H68 M30 44 V68 M50 44 V68" stroke="#8a5a1f" strokeWidth="2" />
      {/* tapa levantada */}
      <g className="pd-lid" style={{ transformOrigin: "14px 34px" }}>
        <rect x="12" y="20" width="56" height="12" rx="3" fill="#d8923d" />
      </g>
    </svg>
  );
}

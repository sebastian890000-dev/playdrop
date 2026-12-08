"use client";

import { useEffect, useRef } from "react";

export function Cover({ p, eager = false }) {
  const image = useRef(null);
  const canvas = useRef(null);
  useEffect(() => {
    if (p.kind !== "game" || !p.image) return;
    const poster = image.current;
    const frame = canvas.current;
    let active = true;
    async function draw() {
      try {
        await poster.decode();
        const { drawPackage } = await import("./drawPackage");
        if (!active) return;
        drawPackage(frame, p, poster);
        frame.hidden = false;
        poster.style.opacity = "0";
      } catch {
        // The original cover stays visible when WebGL or decoding is unavailable.
      }
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        draw();
      }
    }, { rootMargin: "150px" });
    observer.observe(frame.parentElement);
    return () => {
      active = false;
      observer.disconnect();
      frame.hidden = true;
      poster.style.opacity = "";
    };
  }, [p]);

  // Juego cargado en el panel sin portada: mostramos el nombre
  if (!p.image) {
    return (
      <div className="grid h-full w-full place-items-center bg-fg p-4 text-center">
        <span className="font-display text-lg font-extrabold leading-tight text-panel">{p.title}</span>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full" style={{ background: "radial-gradient(ellipse at 42% 39%, #ffffff, #eef1f7 56%, #dde2ee)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={image} src={p.image} alt={p.title} loading={eager ? "eager" : "lazy"} className="h-full w-full bg-panel object-cover" />
      {p.kind === "game" && <canvas ref={canvas} hidden aria-hidden="true" className="absolute inset-0 h-full w-full object-contain" />}
    </div>
  );
}

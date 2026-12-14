"use client";

import { useEffect, useState } from "react";

const INTERVAL = 4000;

/*
  Carrusel de fotos: avanza solo cada 4 segundos y se puede mover con las
  flechas o los puntos. Se pausa con el mouse encima o con el foco adentro,
  y no avanza solo si el sistema pide reducir el movimiento.
  slides: [{ src, alt, caption }]
*/
export function PhotoCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const count = slides.length;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reduced || count < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearInterval(timer);
  }, [paused, reduced, count]);

  if (!count) return null;
  const go = (i) => setIndex((i + count) % count);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Fotos de la tienda"
      className="relative overflow-hidden rounded-2xl bg-fg"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((s, i) => (
          <figure
            key={s.src}
            aria-roledescription="foto"
            aria-label={`${i + 1} de ${count}`}
            aria-hidden={i !== index}
            className="relative aspect-[4/3] w-full shrink-0"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.alt} loading={i === 0 ? "eager" : "lazy"} className="h-full w-full object-contain p-6" />
            {s.caption && (
              <figcaption className="absolute bottom-4 left-4 rounded-full bg-panel/90 px-3 py-1 text-sm font-semibold text-fg">
                {s.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Foto anterior"
            className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-panel/90 text-lg font-bold text-fg hover:bg-panel"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Foto siguiente"
            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-panel/90 text-lg font-bold text-fg hover:bg-panel"
          >
            ›
          </button>
          <div className="absolute bottom-4 right-4 flex gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ver foto ${i + 1} de ${count}`}
                aria-current={i === index}
                className={`h-2.5 rounded-full transition-all ${i === index ? "w-6 bg-tag" : "w-2.5 bg-panel/60 hover:bg-panel"}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

"use client";

import { useState } from "react";
import { StarIcon } from "@/components/ui/StarIcon";

const labels = ["Muy mala", "Mala", "Regular", "Buena", "Excelente"];

// Elegir de 1 a 5 estrellas. Son botones de radio, así funciona con teclado (flechas).
export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Tu calificación</legend>
      <div className="flex items-center gap-3">
        <div className="flex" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-0.5" onMouseEnter={() => setHover(n)}>
              <input
                type="radio"
                name="rating"
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="peer sr-only"
              />
              <span className="sr-only">{n} {n === 1 ? "estrella" : "estrellas"}, {labels[n - 1]}</span>
              <StarIcon
                size={34}
                filled={n <= shown}
                className={`rounded transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent ${n <= shown ? "text-tag drop-shadow-[0_1px_0_#141b3c]" : "text-line"}`}
              />
            </label>
          ))}
        </div>
        <span className="text-sm font-semibold text-muted" aria-hidden>
          {shown ? labels[shown - 1] : "Elegí de 1 a 5"}
        </span>
      </div>
    </fieldset>
  );
}

// Estrellas de solo lectura, para mostrar una calificación
export function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex text-tag" role="img" aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} size={size} filled={n <= Math.round(value)} className={n <= Math.round(value) ? "drop-shadow-[0_1px_0_#141b3c]" : "text-line"} />
      ))}
    </span>
  );
}

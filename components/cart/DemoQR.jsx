"use client";

import { useMemo } from "react";

/*
  QR de ejemplo para la demo. NO es un QR real: dibuja un patrón a partir del
  texto para que se vea como uno. Un QR de verdad se genera con una librería
  (o con el QR que te da tu banco). Sirve solo para mostrar el paso de pago.
*/
const N = 25; // módulos por lado

// Hash simple y estable para repartir los módulos según el texto
function grid(value) {
  const cells = [];
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      h = Math.imul(h ^ (x * 73856093) ^ (y * 19349663), 16777619);
      cells.push((h >>> 9) & 1);
    }
  }
  return cells;
}

// Esquinas de posición, como las de un QR real
const isFinder = (x, y) => {
  const inBox = (ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
  return inBox(0, 0) || inBox(N - 7, 0) || inBox(0, N - 7);
};

function Finder({ x, y }) {
  return (
    <g fill="currentColor">
      <rect x={x} y={y} width="7" height="7" rx="1.5" />
      <rect x={x + 1} y={y + 1} width="5" height="5" rx="1" fill="#fff" />
      <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.6" />
    </g>
  );
}

export function DemoQR({ value, className = "" }) {
  const cells = useMemo(() => grid(value), [value]);

  return (
    <svg viewBox={`0 0 ${N} ${N}`} role="img" aria-label="Código QR de ejemplo" className={className} style={{ color: "#141b3c" }} shapeRendering="crispEdges">
      <rect width={N} height={N} fill="#fff" />
      {cells.map((on, i) => {
        const x = i % N;
        const y = (i / N) | 0;
        if (!on || isFinder(x, y)) return null;
        return <rect key={i} x={x + 0.1} y={y + 0.1} width="0.8" height="0.8" fill="currentColor" />;
      })}
      <Finder x={0} y={0} />
      <Finder x={N - 7} y={0} />
      <Finder x={0} y={N - 7} />
    </svg>
  );
}

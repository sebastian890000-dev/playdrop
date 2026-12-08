"use client";

import { useEffect, useRef, useState } from "react";
import { glyphPaths, tagPaths } from "@/components/intro/logoPaths";

/*
  Intro del logo al entrar o recargar la página: los contornos se dibujan,
  se rellenan con los colores de la marca, el logo se sostiene y se desvanece.
  Vive en el layout, así que no se repite al navegar entre páginas.

  Línea de tiempo (ms)
    0–3010    dibujo de contornos (2650 ms cada uno, con su retraso)
    3100–3800 contorno → relleno
    3800–5000 logo completo
    5000–5600 el logo se desvanece
    5600–5900 la cortina se abre y aparece la tienda
*/
const DRAW = 2650;
const FILL_AT = 3100;
const FILL = 700;
const FADE_AT = 5000;
const FADE = 600;
const END = 5600;
const REVEAL = 300;
const REDUCED_HOLD = 1200;

const ease = (v) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, v)));

// Etiqueta: 0 y 90 ms. Letras: de 120 a 340 ms, escalonadas por letra.
const letters = Math.max(...glyphPaths.map((g) => g.letter)) + 1;
const tagDelays = tagPaths.map((_, i) => i * 90);
const glyphDelays = glyphPaths.map((g) => 120 + Math.round((g.letter * 220) / (letters - 1)));

const COLORS = { bg: "#141b3c", stroke: "#f5edde", tag: "#ffd43b", word: "#f7f8fc" };

export function LogoIntro() {
  const [done, setDone] = useState(false);
  const root = useRef(null);
  const logo = useRef(null);
  const outline = useRef(null);
  const filled = useRef(null);
  const skip = useRef(() => {});

  useEffect(() => {
    const strokes = [...outline.current.querySelectorAll("path")];
    const delays = [...tagDelays, ...glyphDelays];
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    let raf = 0;
    let last = null;
    let elapsed = 0;
    let timer = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      html.style.overflow = prevOverflow;
      setDone(true);
    };

    const render = (t) => {
      strokes.forEach((path, i) => {
        path.style.strokeDashoffset = String(1 - ease((t - delays[i]) / DRAW));
      });
      const f = ease((t - FILL_AT) / FILL);
      filled.current.style.opacity = String(f);
      outline.current.style.opacity = String(1 - f);
      logo.current.style.opacity = String(1 - ease((t - FADE_AT) / FADE));
      root.current.style.opacity = String(1 - ease((t - END) / REVEAL));
    };

    // Un solo bucle con reloj propio: si la pestaña se oculta, el tiempo no corre
    const tick = (now) => {
      if (last !== null) elapsed += Math.min(now - last, 100);
      last = now;
      render(elapsed);
      if (elapsed >= END + REVEAL) return finish();
      raf = requestAnimationFrame(tick);
    };
    const play = () => {
      cancelAnimationFrame(raf);
      last = null;
      raf = requestAnimationFrame(tick);
    };

    // Movimiento reducido: logo completo y quieto un momento, sin dibujo ni fundidos
    const still = () => {
      cancelAnimationFrame(raf);
      render(FILL_AT + FILL);
      clearTimeout(timer);
      timer = setTimeout(finish, REDUCED_HOLD);
    };

    const onVisibility = () => {
      if (motion.matches || finished) return;
      if (document.hidden) cancelAnimationFrame(raf);
      else play();
    };
    const onMotion = () => (motion.matches ? still() : finish());
    const onKey = (e) => e.key === "Escape" && finish();

    if (motion.matches) still();
    else play();
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);
    window.addEventListener("keydown", onKey);
    skip.current = finish;
    // Con JavaScript activo, el reloj lo lleva este bucle y no la red de seguridad de CSS
    root.current.style.animation = "none";

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      html.style.overflow = prevOverflow;
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (done) return null;

  const stroke = { fill: "none", stroke: COLORS.stroke, strokeLinecap: "round", strokeLinejoin: "round" };

  return (
    <div
      ref={root}
      className="logo-intro fixed inset-0 z-[100] grid place-items-center"
      style={{ background: COLORS.bg }}
    >
      <svg
        ref={logo}
        viewBox="-1 -1 125 28"
        role="img"
        aria-label="PlayDrop, logo con una etiqueta de precio amarilla"
        className="h-auto w-[min(clamp(280px,58vw,620px),84vw)] max-[500px]:w-[84vw]"
      >
        {/* Contornos: pathLength=1 permite dejarlos ocultos ya desde el HTML del servidor */}
        <g ref={outline} {...stroke} strokeWidth={0.14}>
          {tagPaths.map((d) => (
            <path key={d} d={d} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          ))}
          {glyphPaths.map((g) => (
            <path key={g.d} d={g.d} pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          ))}
        </g>
        <g ref={filled} opacity="0">
          <path d={tagPaths.join("")} fill={COLORS.tag} fillRule="evenodd" />
          <path d={glyphPaths.map((g) => g.d).join("")} fill={COLORS.word} />
        </g>
      </svg>
      <button
        type="button"
        onClick={() => skip.current()}
        className="absolute bottom-5 right-5 rounded-full px-4 py-2 text-sm font-semibold text-white/70 hover:text-white focus-visible:text-white"
      >
        Saltar intro
      </button>
    </div>
  );
}

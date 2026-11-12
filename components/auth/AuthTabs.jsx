import Link from "next/link";

const tabs = [
  { mode: "login", label: "Iniciar sesión", href: "/login" },
  { mode: "register", label: "Crear cuenta", href: "/registro" },
];

export function AuthTabs({ mode, next }) {
  const q = next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <div className="mb-6 grid grid-cols-2 rounded-lg bg-ink p-1 text-center text-sm">
      {tabs.map((t) => (
        <Link
          key={t.mode}
          href={t.href + q}
          className={`rounded-md py-2 transition ${mode === t.mode ? "bg-panel font-semibold text-fg" : "text-muted hover:text-fg"}`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}

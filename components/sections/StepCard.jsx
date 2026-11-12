export function StepCard({ number, title, text }) {
  return (
    <li className="rounded-xl border border-line bg-panel p-6">
      <span className="font-display text-5xl font-bold text-accent">0{number}</span>
      <h3 className="mt-4 text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-muted">{text}</p>
    </li>
  );
}

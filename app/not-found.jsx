import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="wrap py-24">
      <EmptyState title="Página no encontrada" text="El juego o la página que buscás no existe." href="/" cta="Volver al inicio" />
    </div>
  );
}

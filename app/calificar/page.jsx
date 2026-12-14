import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewsView } from "@/components/reviews/ReviewsView";

export const metadata = { title: "Calificar la tienda" };

export default function RatePage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Calificar la tienda" }]} title="Calificá la tienda" subtitle="Contanos cómo fue tu experiencia comprando en PlayDrop." />
      <div className="wrap py-10">
        <ReviewsView />
      </div>
    </>
  );
}

import { PageHeader } from "@/components/ui/PageHeader";
import { LiveCatalog } from "@/components/catalog/LiveCatalog";

export const metadata = { title: "Todos los juegos" };

export default function GamesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Todos los juegos" }]}
        title="Todos los juegos"
        subtitle="Juegos digitales para PlayStation, Xbox y Nintendo Switch."
      />
      <div className="wrap py-10">
        <LiveCatalog />
      </div>
    </>
  );
}

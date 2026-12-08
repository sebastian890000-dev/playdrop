import { PageHeader } from "@/components/ui/PageHeader";
import { LiveCatalog } from "@/components/catalog/LiveCatalog";

export const metadata = { title: "Buscar" };

export default async function SearchPage({ searchParams }) {
  const { q = "" } = await searchParams;

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Buscar" }]}
        title={q ? `Resultados para «${q}»` : "Buscar"}
        subtitle={q ? "Buscamos en títulos, géneros y consolas." : "Escribí un juego, género o plataforma en el buscador."}
      />
      <div className="wrap py-10">
        <LiveCatalog query={q} />
      </div>
    </>
  );
}

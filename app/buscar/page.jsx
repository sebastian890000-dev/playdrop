import { searchProducts } from "@/lib/products";
import { PageHeader } from "@/components/ui/PageHeader";
import { Catalog } from "@/components/catalog/Catalog";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "Buscar" };

export default async function SearchPage({ searchParams }) {
  const { q = "" } = await searchParams;
  const results = searchProducts(q);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Buscar" }]}
        title={q ? `Resultados para «${q}»` : "Buscar"}
        subtitle={q ? `${results.length} productos encontrados.` : "Escribí un juego, género o plataforma en el buscador."}
      />
      <div className="wrap py-10">
        {results.length ? (
          // key: reinicia los filtros cuando cambia la búsqueda
          <Catalog key={q} items={results} />
        ) : (
          <EmptyState title="No encontramos nada" text="Probá con otro nombre o mirá todos los juegos." href="/juegos" cta="Ver juegos" />
        )}
      </div>
    </>
  );
}

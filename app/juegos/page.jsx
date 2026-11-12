import { products } from "@/lib/products";
import { PageHeader } from "@/components/ui/PageHeader";
import { Catalog } from "@/components/catalog/Catalog";

export const metadata = { title: "Todos los juegos" };

export default function GamesPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Todos los juegos" }]}
        title="Todos los juegos"
        subtitle={`${products.length} juegos digitales para PlayStation, Xbox y Nintendo Switch.`}
      />
      <div className="wrap py-10">
        <Catalog items={products} />
      </div>
    </>
  );
}

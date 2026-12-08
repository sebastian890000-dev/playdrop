import { allProducts, getPlatform, getProduct } from "@/lib/products";
import { ProductView } from "@/components/product/ProductView";

export function generateStaticParams() {
  return allProducts.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = getProduct(id);
  return p ? { title: `${p.title} — Clave ${getPlatform(p.platform).name}`, description: p.description } : { title: "Juego" };
}

// Los juegos agregados desde el panel admin no están en el catálogo base:
// ProductView los busca en el catálogo guardado en el navegador.
export default async function ProductPage({ params }) {
  const { id } = await params;
  return <ProductView id={id} initial={getProduct(id)} />;
}

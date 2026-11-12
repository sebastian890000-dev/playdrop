import { notFound } from "next/navigation";
import { allProducts, getPlatform, getProduct } from "@/lib/products";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Cover } from "@/components/product/Cover";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductInfo } from "@/components/product/ProductInfo";
import { ActivationSteps } from "@/components/product/ActivationSteps";
import { RelatedProducts } from "@/components/product/RelatedProducts";

export function generateStaticParams() {
  return allProducts.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = getProduct(id);
  return p ? { title: `${p.title} — Clave ${getPlatform(p.platform).name}`, description: p.description } : {};
}

export default async function ProductPage({ params }) {
  const { id } = await params;
  const p = getProduct(id);
  if (!p) notFound();
  const platform = getPlatform(p.platform);

  return (
    <div className="wrap py-10">
      <Breadcrumbs
        items={[
          p.kind === "giftcard"
            ? { label: "Tarjetas regalo", href: "/tarjetas-regalo" }
            : { label: platform.name, href: `/plataforma/${platform.slug}` },
          { label: p.title },
        ]}
      />

      {/* En móvil: info → compra → activación. En escritorio la compra queda fija a la derecha. */}
      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="grid gap-8 md:grid-cols-[280px_1fr]">
          <div className="aspect-[3/4] max-w-xs overflow-hidden rounded-2xl border border-line md:max-w-none"><Cover p={p} /></div>
          <ProductInfo p={p} platform={platform} />
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BuyBox p={p} platform={platform} />
        </div>
        <ActivationSteps platform={platform} />
      </div>

      <RelatedProducts p={p} />
    </div>
  );
}

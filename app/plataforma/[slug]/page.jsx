import { notFound } from "next/navigation";
import { getPlatform, platforms, products } from "@/lib/products";
import { PageHeader } from "@/components/ui/PageHeader";
import { Catalog } from "@/components/catalog/Catalog";
import { PlatformTabs } from "@/components/catalog/PlatformTabs";

// Genera /plataforma/pc, /plataforma/playstation, etc. al compilar
export function generateStaticParams() {
  return platforms.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const pl = getPlatform(slug);
  return pl ? { title: `Juegos de ${pl.name}` } : {};
}

export default async function PlatformPage({ params }) {
  const { slug } = await params;
  const platform = getPlatform(slug);
  if (!platform) notFound();

  const items = products.filter((p) => p.platform === slug);

  return (
    <>
      <PageHeader
        crumbs={[{ label: platform.name }]}
        title={`Juegos de ${platform.name}`}
        subtitle={`${items.length} juegos para ${platform.name} en versión digital.`}
      />
      <div className="wrap py-10">
        <PlatformTabs current={slug} />
        <Catalog items={items} showPlatform={false} />
      </div>
    </>
  );
}

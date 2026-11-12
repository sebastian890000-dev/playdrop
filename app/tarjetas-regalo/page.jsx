import { giftcards } from "@/lib/products";
import { PageHeader } from "@/components/ui/PageHeader";
import { GiftCard } from "@/components/product/GiftCard";

export const metadata = { title: "Tarjetas regalo y saldo" };

export default function GiftCardsPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ label: "Tarjetas regalo" }]}
        title="Tarjetas regalo y saldo"
        subtitle="Recargá tu cuenta o regalá saldo. El código llega al instante."
      />
      <div className="wrap grid grid-cols-2 gap-4 py-10 lg:grid-cols-4">
        {giftcards.map((g) => <GiftCard key={g.id} g={g} />)}
      </div>
    </>
  );
}

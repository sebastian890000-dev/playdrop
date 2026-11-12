import { giftcards } from "@/lib/products";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { GiftCard } from "@/components/product/GiftCard";

export function GiftCards() {
  return (
    <section className="py-20">
      <div className="wrap">
        <SectionHeading
          title="Tarjetas regalo y saldo"
          subtitle="Recargá tu cuenta o regalá saldo. El código llega al instante."
          href="/tarjetas-regalo"
          cta="Ver todas las tarjetas"
        />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {giftcards.slice(0, 4).map((g) => <GiftCard key={g.id} g={g} />)}
        </div>
      </div>
    </section>
  );
}

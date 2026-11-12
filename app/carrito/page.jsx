import { PageHeader } from "@/components/ui/PageHeader";
import { CartView } from "@/components/cart/CartView";

export const metadata = { title: "Carrito" };

export default function CartPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Carrito" }]} title="Tu carrito" />
      <div className="wrap py-10">
        <CartView />
      </div>
    </>
  );
}

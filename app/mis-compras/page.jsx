import { PageHeader } from "@/components/ui/PageHeader";
import { MyOrders } from "@/components/account/MyOrders";

export const metadata = { title: "Mis compras", robots: { index: false } };

export default function MyOrdersPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Mis compras" }]} title="Mis compras" subtitle="Tus pedidos y los códigos de cada juego." />
      <div className="wrap py-10">
        <MyOrders />
      </div>
    </>
  );
}

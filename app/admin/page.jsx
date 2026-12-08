import { AdminPanel } from "@/components/admin/AdminPanel";

export const metadata = { title: "Panel de administración", robots: { index: false, follow: false } };

export default function AdminPage() {
  return <AdminPanel />;
}

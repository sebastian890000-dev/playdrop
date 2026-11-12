import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Toast } from "@/components/ui/Toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" });

export const metadata = {
  title: { default: "PlayDrop — Juegos y claves digitales", template: "%s · PlayDrop" },
  description: "Comprá juegos y claves digitales para PC, PlayStation, Xbox y Nintendo con entrega instantánea.",
};

// Header, footer, carrito lateral y avisos se comparten en todas las páginas
export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${inter.variable} ${grotesk.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <StoreProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <Toast />
        </StoreProvider>
      </body>
    </html>
  );
}

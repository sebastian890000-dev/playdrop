import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { CatalogProvider } from "@/components/CatalogProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { Toast } from "@/components/ui/Toast";
import { LogoIntro } from "@/components/intro/LogoIntro";

// Una sola familia: Bricolage tiene eje óptico y de ancho, así sirve para titulares y texto
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", axes: ["opsz", "wdth"] });

export const metadata = {
  title: { default: "PlayDrop — Juegos y claves digitales", template: "%s · PlayDrop" },
  description: "Comprá juegos y claves digitales para PC, PlayStation, Xbox y Nintendo con entrega instantánea.",
};

// Header, footer, carrito lateral y avisos se comparten en todas las páginas
export default function RootLayout({ children }) {
  return (
    <html lang="es" className={bricolage.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <CatalogProvider>
          <StoreProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <Toast />
            {/* Se muestra al entrar o recargar; al navegar dentro de la tienda el layout no se vuelve a montar */}
            <LogoIntro />
          </StoreProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}

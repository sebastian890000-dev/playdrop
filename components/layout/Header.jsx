"use client";

import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { NavLinks } from "@/components/layout/NavLinks";
import { SearchBar } from "@/components/layout/SearchBar";
import { UserMenu } from "@/components/layout/UserMenu";
import Link from "next/link";
import { CartButton } from "@/components/cart/CartButton";
import { StarIcon } from "@/components/ui/StarIcon";
import { MobileMenu } from "@/components/layout/MobileMenu";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-md">
      <div className="wrap flex h-16 items-center gap-6">
        <Logo />
        <NavLinks className="hidden xl:flex" />
        <SearchBar />
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <UserMenu />
          <Link href="/calificar" className="btn btn-ghost !px-3" aria-label="Calificar la tienda" title="Calificar la tienda">
            <StarIcon />
          </Link>
          <CartButton />
          <button
            className="btn btn-ghost !px-3 xl:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
        </div>
      </div>
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </header>
  );
}

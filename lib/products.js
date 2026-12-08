// Datos de la tienda. El catálogo sale de lib/catalog.json, que genera
// scripts/importar-catalogo.mjs (muestra de marketplaybolivia.com, proyecto académico).
// Cuando tengas backend, esto sale de tu API o base de datos.
import catalog from "./catalog.json";

export const platforms = [
  { slug: "ps5", name: "PlayStation 5", short: "PS5", activation: "Entrá a tu PS5 con la cuenta que te enviamos por email y descargá el juego desde la biblioteca." },
  { slug: "ps4", name: "PlayStation 4", short: "PS4", activation: "Entrá a tu PS4 con la cuenta que te enviamos por email y descargá el juego desde la biblioteca." },
  { slug: "xbox", name: "Xbox One", short: "Xbox", activation: "Iniciá sesión en tu Xbox con la cuenta que te enviamos y descargá el juego desde «Mis juegos y aplicaciones»." },
  { slug: "nintendo", name: "Nintendo Switch", short: "Switch", activation: "Entrá a Nintendo eShop con la cuenta que te enviamos y descargá el juego." },
];

// Color de cada consola (clases de Tailwind), el mismo que usa la caja 3D
export const platformColor = { ps5: "bg-ps5", ps4: "bg-ps4", xbox: "bg-xbox", nintendo: "bg-nintendo" };

const otherPlatforms = { otras: { slug: "otras", name: "Varios", activation: "Canjeá el código en la tienda o app indicada en la tarjeta." } };

export const products = catalog.filter((p) => p.kind === "game");
export const giftcards = catalog.filter((p) => p.kind === "giftcard");
export const allProducts = catalog;

export const getPlatform = (slug) => platforms.find((p) => p.slug === slug) ?? otherPlatforms[slug];
export const platformName = (slug) => getPlatform(slug)?.name ?? slug;
export const getProduct = (id) => allProducts.find((p) => p.id === id);
export const productUrl = (p) => `/juego/${p.id}`;

export const searchProducts = (q) => {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  return allProducts.filter((p) =>
    [p.title, p.genre, platformName(p.platform)].some((s) => s.toLowerCase().includes(t))
  );
};

export const money = (n) =>
  `Bs. ${n.toLocaleString("es-BO", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

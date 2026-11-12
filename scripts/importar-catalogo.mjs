// Importa una muestra de productos de marketplaybolivia.com (API pública de WooCommerce)
// para el proyecto académico. Guarda los datos en lib/catalog.json y las imágenes en public/juegos/.
//
// Uso:  node scripts/importar-catalogo.mjs

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://marketplaybolivia.com/wp-json/wc/store/v1";
const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "juegos");

// categoría de la tienda → plataforma de PlayDrop, y cuántos productos traer
const SOURCES = [
  { category: 67, platform: "ps5", kind: "game", take: 16 },
  { category: 20, platform: "ps4", kind: "game", take: 14 },
  { category: 66, platform: "xbox", kind: "game", take: 12 },
  { category: 107, platform: "nintendo", kind: "game", take: 8 },
  { category: 22, platform: null, kind: "giftcard", take: 10 },
  { category: 25, platform: "ps4", kind: "giftcard", take: 4 },
];

const GENRES = [
  [/rol/i, "RPG"],
  [/pelea/i, "Pelea"],
  [/carrera/i, "Carreras"],
  [/deporte/i, "Deportes"],
  [/shooter/i, "Shooter"],
  [/niños/i, "Familiar"],
  [/para 2/i, "Cooperativo"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const decode = (s = "") =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const genreOf = (cats) => {
  for (const [re, g] of GENRES) if (cats.some((c) => re.test(c.name))) return g;
  return "Acción";
};

const giftPlatform = (cats, name) => {
  const t = (cats.map((c) => c.name).join(" ") + " " + name).toLowerCase();
  if (t.includes("xbox")) return "xbox";
  if (t.includes("nintendo")) return "nintendo";
  if (t.includes("ps") || t.includes("playstation")) return "ps4";
  return "otras";
};

// elige del srcset la imagen más chica que tenga al menos 600px de ancho
const pickImage = (img) => {
  const options = (img.srcset || "")
    .split(",")
    .map((s) => s.trim().split(/\s+/))
    .map(([url, w]) => ({ url, w: parseInt(w, 10) || 0 }))
    .filter((o) => o.url)
    .sort((a, b) => a.w - b.w);
  return options.find((o) => o.w >= 600)?.url || img.src;
};

async function getJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": "playdrop-proyecto-academico" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function download(url, file) {
  const res = await fetch(url, { headers: { "User-Agent": "playdrop-proyecto-academico" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
}

await mkdir(IMG_DIR, { recursive: true });
const seen = new Set();
const catalog = [];

for (const src of SOURCES) {
  const list = await getJson(`${BASE}/products?category=${src.category}&per_page=${src.take * 2}&orderby=popularity`);
  let added = 0;

  for (const p of list) {
    if (added >= src.take) break;
    if (seen.has(p.slug) || !p.images?.length || !p.is_purchasable) continue;
    seen.add(p.slug);

    const unit = 10 ** p.prices.currency_minor_unit;
    const price = Number(p.prices.price) / unit;
    const regular = Number(p.prices.regular_price) / unit;
    if (!price) continue;

    const imgUrl = pickImage(p.images[0]);
    const ext = path.extname(new URL(imgUrl).pathname) || ".jpg";
    const fileName = `${p.slug}${ext}`;
    try {
      await download(imgUrl, path.join(IMG_DIR, fileName));
    } catch (e) {
      console.warn(`  sin imagen, se omite: ${p.slug} (${e.message.split(" ")[0]})`);
      continue;
    } finally {
      await sleep(250); // sin apurar al servidor de la tienda
    }

    catalog.push({
      id: p.slug,
      title: decode(p.name),
      kind: src.kind,
      platform: src.platform ?? giftPlatform(p.categories, p.name),
      genre: src.kind === "giftcard" ? "Tarjeta regalo" : genreOf(p.categories),
      price,
      ...(regular > price ? { oldPrice: regular } : {}),
      rating: Number(p.average_rating) || null,
      image: `/juegos/${fileName}`,
      // Descripción propia: la de la tienda trae su teléfono y enlaces de compra
      description:
        src.kind === "giftcard"
          ? `${decode(p.name)}. Código digital que se entrega por email apenas se confirma el pago.`
          : `${decode(p.name)} en versión digital original. Cuenta principal: jugás con tu propio usuario, con o sin conexión a internet.`,
      source: p.permalink,
    });
    added++;
  }
  console.log(`categoría ${src.category}: ${added} productos`);
}

await writeFile(path.join(ROOT, "lib", "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
console.log(`Listo: ${catalog.length} productos en lib/catalog.json`);

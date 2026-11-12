# PlayDrop

Tienda de juegos digitales hecha con **Next.js 15**, **React 19** y **Tailwind CSS 4** (en JavaScript).
Proyecto académico sin fines comerciales.

Versión publicada: https://playdrop.sebastian890000.workers.dev

## Requisitos

- [Node.js](https://nodejs.org) 20 o más nuevo (incluye `npm`)

## Cómo correrlo

Abrí una terminal dentro de esta carpeta y ejecutá:

```bash
npm install
npm run dev
```

Después abrí http://localhost:3000 en el navegador.

`npm install` descarga las dependencias (la carpeta `node_modules`); solo hace falta la primera vez.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo en http://localhost:3000 |
| `npm run build` | Compila la versión de producción |
| `npm run start` | Corre la versión compilada |
| `npm run lint` | Revisa el código con ESLint |
| `npm run deploy` | Publica en Cloudflare Workers (requiere `npx wrangler login` con tu cuenta) |
| `node scripts/importar-catalogo.mjs` | Vuelve a descargar el catálogo de ejemplo |

## Estructura

```
app/                 páginas (cada carpeta es una ruta)
  page.jsx           inicio
  plataforma/[slug]  catálogo por plataforma (/plataforma/ps5, ...)
  juego/[id]         ficha de cada juego
  juegos/            todos los juegos
  tarjetas-regalo/   tarjetas de saldo
  buscar/            resultados de búsqueda
  carrito/           carrito y pago
  login/ registro/   inicio de sesión y creación de cuenta
components/          componentes, agrupados por tema
  layout/            header, menú, footer
  sections/          secciones del inicio
  product/           tarjetas, portada, precio, ficha
  catalog/           catálogo con filtros y orden
  cart/              carrito
  auth/              formularios de sesión
  ui/                piezas chicas reutilizables
  StoreProvider.jsx  estado global: carrito y usuario
lib/
  products.js        plataformas y funciones de productos
  catalog.json       datos de los productos
public/juegos/       imágenes de los productos
scripts/             script que importa el catálogo
```

## Notas

- El inicio de sesión y el pago son de demostración: no hay backend. El usuario y el carrito se guardan en el navegador (`localStorage`).
- Los datos e imágenes del catálogo son una muestra tomada de marketplaybolivia.com para fines académicos.

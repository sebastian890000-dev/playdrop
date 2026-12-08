// Generador de códigos digitales aleatorios.
// Sin O, I, 0 ni 1, que se confunden; con el formato típico de cada consola.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 símbolos: byte & 31 no tiene sesgo

const FORMATS = {
  ps5: [4, 4, 4],
  ps4: [4, 4, 4],
  xbox: [5, 5, 5, 5, 5],
  nintendo: [4, 4, 4, 4],
};

function randomCode(platform) {
  const groups = FORMATS[platform] ?? [4, 4, 4, 4];
  const bytes = crypto.getRandomValues(new Uint8Array(groups.reduce((a, b) => a + b, 0)));
  let i = 0;
  return groups.map((n) => Array.from({ length: n }, () => ALPHABET[bytes[i++] & 31]).join("")).join("-");
}

// Genera `count` códigos que no estén en `taken` (Set) ni se repitan entre sí
export function generateCodes(platform, count, taken = new Set()) {
  const out = [];
  const seen = new Set(taken);
  while (out.length < count) {
    const code = randomCode(platform);
    if (seen.has(code)) continue;
    seen.add(code);
    out.push(code);
  }
  return out;
}

// Texto del formulario → lista de códigos limpia (uno por línea, sin vacíos)
export const parseCodes = (text) =>
  text
    .split(/\r?\n/)
    .map((c) => c.trim().toUpperCase())
    .filter(Boolean);

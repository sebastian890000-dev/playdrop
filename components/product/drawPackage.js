import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const platforms = {
  ps5: { plastic: 0x2465bc, band: "#f2f4fa", ink: "#172133", label: "PS5" },
  ps4: { plastic: 0x1254ae, band: "#174690", ink: "#ffffff", label: "PS4" },
  xbox: { plastic: 0x288335, band: "#226332", ink: "#ffffff", label: "XBOX" },
  nintendo: { plastic: 0xc72a30, band: "#d51d2b", ink: "#ffffff", label: "NINTENDO SWITCH" },
};

let renderer;

function coverTexture(image, style, label) {
  const sheet = document.createElement("canvas");
  sheet.width = 512;
  sheet.height = 740;
  const ctx = sheet.getContext("2d");
  ctx.fillStyle = style.band;
  ctx.fillRect(0, 0, 512, 740);
  ctx.fillStyle = style.ink;
  ctx.font = "bold 36px system-ui";
  ctx.fillText(label, 20, 48);
  const scale = Math.max(512 / image.naturalWidth, 676 / image.naturalHeight);
  const w = 512 / scale;
  const h = 676 / scale;
  ctx.drawImage(image, (image.naturalWidth-w)/2, (image.naturalHeight-h)/2, w, h, 0, 64, 512, 676);
  return new THREE.CanvasTexture(sheet);
}

// Render on demand and copy the frame so the entire catalog shares one WebGL context.
export function drawPackage(canvas, product, image) {
  renderer ??= new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(540, 640, false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1.95, 1.95, 2.31, -2.31, 0.1, 30);
  camera.position.z = 8;
  const style = platforms[product.platform];
  const cart = product.platform === "nintendo";
  const label = cart && /switch\s*2/i.test(product.title) ? "NINTENDO SWITCH 2" : style.label;
  const jacket = coverTexture(image, style, label);
  const art = new THREE.Texture(image);
  art.needsUpdate = true;
  for (const texture of [art, jacket]) texture.colorSpace = THREE.SRGBColorSpace;

  function mesh(parent, geometry, material, x, y, z) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function plastic(color) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.36 });
  }
  const box = new THREE.Group();
  box.position.set(-0.31, 0.22, 0);
  box.rotation.set(0.065, 0.31, -0.055);
  scene.add(box);
  const width = cart ? 1.94 : 2.25;
  mesh(box, new RoundedBoxGeometry(width, 3.13, 0.23, 2, 0.055), plastic(style.plastic), 0, 0, 0);
  mesh(box, new THREE.PlaneGeometry(width-0.09, 2.99), new THREE.MeshBasicMaterial({ map: jacket }), 0, 0, 0.118);

  const media = new THREE.Group();
  media.position.set(cart ? 0.93 : 0.81, -1.04, 0.75);
  media.rotation.set(0.12, -0.27, cart ? -0.13 : 0.09);
  scene.add(media);
  const printed = new THREE.MeshBasicMaterial({ map: art });
  if (cart) {
    mesh(media, new RoundedBoxGeometry(0.94, 1.25, 0.13, 2, 0.07), plastic(label.endsWith("2") ? 0xd52432 : 0x32343b), 0, 0, 0);
    mesh(media, new THREE.PlaneGeometry(0.77, 0.91), new THREE.MeshBasicMaterial({ map: jacket }), 0, 0.075, 0.069);
  } else {
    const silver = new THREE.MeshStandardMaterial({ color: 0xd8e4f4, metalness: 0.35, roughness: 0.24 });
    mesh(media, new THREE.RingGeometry(0.14, 0.97, 96), silver, 0, 0, 0);
    mesh(media, new THREE.RingGeometry(0.25, 0.943, 96), printed, 0, 0, 0.004);
  }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8296b1, 1.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-3, 5, 6);
  scene.add(key);
  try {
    renderer.render(scene, camera);
    canvas.width = 540;
    canvas.height = 640;
    canvas.getContext("2d").drawImage(renderer.domElement, 0, 0);
  } finally {
    scene.traverse(part => {
      if (part.isMesh) {
        part.geometry.dispose();
        part.material.dispose();
      }
    });
    printed.dispose();
    art.dispose();
    jacket.dispose();
  }
}

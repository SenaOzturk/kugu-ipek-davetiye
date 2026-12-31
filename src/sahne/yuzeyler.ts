import * as THREE from "three";

export const RENK = { adacayi: 0xa9b19a, koyu: 0x6f7862, fildisi: 0xf4eee4, inci: 0xfbf8f2, altin: 0xc6a875 };

/** Stüdyo ışığı: sol üstte geniş softbox, sağda ince şerit. İnci ve altındaki parıltıyı bu verir. */
export function studyo(r: THREE.WebGLRenderer, ortam: number) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: ortam, side: THREE.BackSide })));
  const kutu = (x: number, y: number, z: number, w: number, h: number, guc: number, renk = 0xfffaf3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(guc), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  kutu(-7, 9, 9, 9, 6, 5.5);
  kutu(11, 1, 5, 1.6, 12, 3);
  kutu(0, -11, 6, 14, 5, 0.9, 0xc9d0ba);
  kutu(2.5, 4, 13, 3, 2.4, 2.6); kutu(-3.5, -2, 14, 1.2, 5, 1.4); kutu(5, 9, 8, 2, 4, 3);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, 0.02).texture;
  p.dispose();
  s.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); o.material.dispose(); } });
  return t;
}

export const inciMalzeme = () => new THREE.MeshPhysicalMaterial({ color: 0xe4d7c1, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: 0.35, iridescenceIOR: 1.35, sheen: 0.4, sheenColor: new THREE.Color(0xffe6dc), envMapIntensity: 1.35 });
export const altinMalzeme = () => new THREE.MeshStandardMaterial({ color: 0xe8c78f, metalness: 1, roughness: 0.27, envMapIntensity: 1.5 });
export const kristalMalzeme = () => new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.25, roughness: 0.04, ior: 2.2, flatShading: true, envMapIntensity: 1.5 });

/** Pırlanta kesim: sivri dip, iki sıra taç. Her yüzeyin tonu ayrı ki küçükken de taş gibi parlasın. */
export function kristalGeo() {
  const l = new THREE.LatheGeometry([[0, -0.5], [0.95, -0.02], [1, 0.08], [0.8, 0.32], [0.42, 0.48], [0, 0.52]].map(p => new THREE.Vector2(p[0], p[1])), 8);
  l.rotateX(Math.PI / 2);
  const g = l.toNonIndexed(), n = g.attributes.position.count, c = new Float32Array(n * 3); l.dispose();
  const ton = [[1, 1, 1], [0.56, 0.57, 0.53], [0.94, 0.94, 0.9], [0.66, 0.72, 0.68], [1, 0.98, 0.93], [0.42, 0.48, 0.45], [0.86, 0.87, 0.82]];
  for (let i = 0; i < n; i += 6) { const t = ton[(i / 6 * 3) % 7]; for (let j = 0; j < 6; j++) c.set(t, (i + j) * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); g.computeVertexNormals();
  return g;
}

/** Burgulu halat: çember etrafında dönen üç tel. */
export function halatGeo(R: number, a: number, tel: number, tur: number, parca: number) {
  return [0, 1, 2].map(k => {
    class Tel extends THREE.Curve<THREE.Vector3> {
      getPoint(t: number, h = new THREE.Vector3()) {
        const q = t * Math.PI * 2, f = q * tur + (k * Math.PI * 2) / 3, r = R + a * Math.cos(f);
        return h.set(r * Math.cos(q), r * Math.sin(q), a * Math.sin(f));
      }
    }
    return new THREE.TubeGeometry(new Tel(), parca, tel, 6, true);
  });
}

/** Tüy: ortada sap, iki yanda sırt sırt dizilmiş teller, kavisli gövde. Boy 1, dip orijinde. */
export function tuyGeo() {
  const nt = 260, ns = 16, v: number[] = [], ix: number[] = [], SIRA = 52;
  for (let i = 0; i <= nt; i++) {
    const t = i / nt;
    const en = 0.155 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + t * 0.95)), 0.6) * (1 - 0.3 * t) * (t < 0.13 ? Math.pow(t / 0.13, 2) * 0.9 + 0.05 : 1);
    for (let j = 0; j <= ns; j++) {
      const s = (j / ns) * 2 - 1, a = Math.abs(s);
      const faz = (t * SIRA) % 1, dis = 1 - 0.09 * faz * a, yarik = Math.sin(t * 23.7 + (s > 0 ? 2 : 0)) > 0.93 ? 0.72 : 1;
      const x = s * en * dis * yarik * (s > 0 ? 0.8 : 1) + 0.11 * t * t, y = t + a * en * 0.62;
      const z = 0.075 * Math.sin(t * Math.PI) - a * a * 0.05 + (a > 0.04 ? 0.002 * Math.sin((t * SIRA - a * 1.6) * Math.PI * 2) : 0.016);
      v.push(x, y, z);
    }
  }
  for (let i = 0; i < nt; i++) for (let j = 0; j < ns; j++) { const a = i * (ns + 1) + j, b = a + ns + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}

/** Dokuma ipek için döşenebilir normal haritası. */
export function ipekNormal(tekrarX: number, tekrarY: number) {
  const n = 128, h = new Float32Array(n * n), d = new Uint8Array(n * n * 4);
  let r = 11; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const sat = Array.from({ length: n }, R), sut = Array.from({ length: n }, R);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) h[y * n + x] = 0.5 * sat[y] + 0.35 * sut[x] + 0.35 * R() + 0.25 * Math.sin((x + y * 2) * Math.PI / 4);
  const al = (x: number, y: number) => h[((y + n) % n) * n + ((x + n) % n)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    d[i] = 128 + (al(x - 1, y) - al(x + 1, y)) * 34; d[i + 1] = 128 + (al(x, y - 1) - al(x, y + 1)) * 34; d[i + 2] = 250; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(tekrarX, tekrarY);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

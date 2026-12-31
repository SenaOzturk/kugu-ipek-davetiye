import * as THREE from "three";
import gsap from "gsap";
import isleme from "./isleme.json";
import { RENK, altinMalzeme, halatGeo, inciMalzeme, ipekNormal, kristalGeo, kristalMalzeme, studyo, tuyGeo } from "./yuzeyler";
import kapiUrl from "../assets/kapi.webp";
import kapiNormalUrl from "../assets/kapi-normal.webp";
import kapiYukseklikUrl from "../assets/kapi-yukseklik.webp";
import kanatUrl from "../assets/kanat.webp";
import kanatNormalUrl from "../assets/kanat-normal.webp";

/* Ölçü: 1 birim = 100 px. Kamera iç duvardan D uzaktayken duvar düzlemi ekranla birebir örtüşür. */
const D = 11, ODA = 2.4, KABARTMA = 0.32;
const GW = 576, GH = 2048; // kapı görselinin yarısı

export interface Sahne { ac(bitti: () => void): void; isikKonumu(x: number, y: number): void; kapat(): void }

export async function sahneKur(kap: HTMLElement, isimleriCiz: (w: number, h: number) => HTMLCanvasElement | null, bozuldu: () => void): Promise<Sahne> {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  let dpr = Math.min(devicePixelRatio || 1, 2);
  r.setPixelRatio(dpr);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping;
  const tuval = r.domElement; tuval.setAttribute("aria-hidden", "true");

  const yukle = new THREE.TextureLoader();
  const [kapiT, kapiN, kapiY, kanatT, kanatN] = await Promise.all([kapiUrl, kapiNormalUrl, kapiYukseklikUrl, kanatUrl, kanatNormalUrl].map(u => yukle.loadAsync(u)));
  kapiT.colorSpace = kanatT.colorSpace = THREE.SRGBColorSpace;
  [kapiT, kapiN, kanatT, kanatN].forEach(t => (t.anisotropy = 8));

  const sahne = new THREE.Scene(); sahne.background = new THREE.Color(RENK.fildisi);
  sahne.environment = studyo(r, 0xa3a29d); const parlak = studyo(r, 0x2f2e2a); sahne.environmentIntensity = 0.45;
  const kamera = new THREE.PerspectiveCamera(40, 1, 0.5, 40);
  const gunes = new THREE.DirectionalLight(0xfffaf3, 2.7);
  gunes.castShadow = true; gunes.shadow.mapSize.set(1024, 1024); gunes.shadow.radius = 6; gunes.shadow.intensity = 0.62; gunes.shadow.bias = -0.0008; gunes.shadow.normalBias = 0.02;
  sahne.add(gunes, gunes.target, new THREE.HemisphereLight(0xffffff, 0xdfe2da, 0.5));
  const muhurIsik = new THREE.PointLight(0xffe2a8, 0, 5, 1.6); sahne.add(muhurIsik);

  const inciG = new THREE.SphereGeometry(1, 22, 16), kristalG = kristalGeo(), tuyG = tuyGeo();
  const inciM = inciMalzeme(), altinM = altinMalzeme(), kristalM = kristalMalzeme(); altinM.envMap = inciM.envMap = parlak;
  const tuyM = new THREE.MeshPhysicalMaterial({ color: 0xfbf6ec, roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide });

  /* ---- Kapı malzemesi: ışığı bükerek yayılan su halkası içinde ---- */
  const dalga = { value: 0 };
  const kapiMalzeme = (yon: number) => {
    const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1.03, 1.07, 1.1), map: kapiT, normalMap: kapiN, displacementMap: kapiY, displacementScale: KABARTMA, roughness: 0.58, sheen: 0.35, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xfff4e0), envMapIntensity: 0.9 });
    m.normalScale.set(0.85, 0.85);
    m.onBeforeCompile = s => {
      s.uniforms.uDalga = dalga;
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uDalga;")
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec2 f = vec2(${(-yon).toFixed(1)} * (1.0 - vMapUv.x) * 0.28125, vMapUv.y - 0.424);
          float u = length(f) + 1e-4, on = uDalga * 0.95;
          float zarf = smoothstep(on, on - 0.03, u) * smoothstep(on - 0.42, on - 0.04, u) * (1.0 - smoothstep(0.6, 1.0, uDalga));
          normal = normalize(normal + vec3(f / u, 0.0) * sin((u - on) * 165.0) * zarf * 0.24); }`);
    };
    m.customProgramCacheKey = () => "kapi" + yon;
    return m;
  };
  const kapiSol = kapiMalzeme(1), kapiSag = kapiMalzeme(-1);

  const dizi = (geo: THREE.BufferGeometry, mal: THREE.Material, l: { x: number; y: number; z: number; r: number; d?: THREE.Euler }[]) => {
    const m = new THREE.InstancedMesh(geo, mal, l.length), o = new THREE.Object3D();
    l.forEach((k, i) => { o.position.set(k.x, k.y, k.z); o.scale.setScalar(k.r); if (k.d) o.rotation.copy(k.d); else o.rotation.set(0, 0, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = m.receiveShadow = true; return m;
  };
  const egik = (i: number) => new THREE.Euler(Math.sin(i * 5.1) * 0.5, Math.cos(i * 3.7) * 0.5, i);

  let W = 0, H = 0, kok = new THREE.Group(), kapilar: THREE.Group[] = [], muhur = new THREE.Group(), sacilan: THREE.Object3D[] = [], isim: THREE.Mesh | null = null;
  const tuyler: THREE.Mesh[] = [];
  const durum = { acik: false, aciliyor: false, z: D, kx: 0, ky: 0 };

  /* ---- Mühür ---- */
  function muhurYap(R: number) {
    const g = new THREE.Group(), ekle = (geo: THREE.BufferGeometry, mal: THREE.Material, z = 0) => { const m = new THREE.Mesh(geo, mal); m.position.z = z; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const mat = altinMalzeme(); mat.roughness = 0.42;
    const taban = ekle(new THREE.CylinderGeometry(0.9, 0.95, 0.16, 64), mat); taban.rotation.x = Math.PI / 2;
    halatGeo(0.915, 0.05, 0.058, 19, 460).forEach(h => ekle(h, altinM, 0.05));
    halatGeo(0.565, 0.026, 0.03, 16, 320).forEach(h => ekle(h, altinM, 0.13));
    const ipek = new THREE.MeshPhysicalMaterial({ color: 0xf1e7d6, roughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color(0xffffff), normalMap: ipekNormal(5, 5) });
    ekle(new THREE.RingGeometry(0.56, 0.87, 64), ipek, 0.085);
    // hafif bombeli orta
    const b = new THREE.SphereGeometry(1.35, 40, 14, 0, Math.PI * 2, 0, Math.asin(0.56 / 1.35)); b.rotateX(Math.PI / 2);
    ekle(b, ipek, 0.1 - 1.35 * Math.cos(Math.asin(0.56 / 1.35)));
    const f = ekle(tuyG, new THREE.MeshStandardMaterial({ color: 0xdcc08a, metalness: 0.75, roughness: 0.38, side: THREE.DoubleSide }), 0.2); f.scale.set(1.05, 0.92, 0.95); f.position.set(-0.13, -0.45, 0.205); f.rotation.z = -0.14;
    const n = 24; sacilan = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / 2, tas = i % 3 === 0;
      if (tas) { const y = ekle(new THREE.TorusGeometry(0.082, 0.014, 8, 24), altinM, 0.12); y.position.set(0.715 * Math.cos(a), 0.715 * Math.sin(a), 0.12); }
      const m = ekle(tas ? kristalG : inciG, tas ? kristalM : inciM);
      m.scale.setScalar(tas ? 0.084 : 0.08); m.position.set(0.715 * Math.cos(a), 0.715 * Math.sin(a), tas ? 0.13 : 0.14); m.userData.a = a; sacilan.push(m);
    }
    g.scale.setScalar(R); return g;
  }

  function kapiYap(yon: number, h: number) {
    // yon 1: sol kanat (menteşe solda). Sağ kanat aynı kabartmanın aynadaki eşi.
    const g = new THREE.Group(), en = W / 2, p = h / GH, oran = en / (GW * p); // ekranda görünen pay
    const geo = new THREE.PlaneGeometry(en, H, 110, 300), uv = geo.attributes.uv as THREE.BufferAttribute, v0 = 0.5 - H / h / 2;
    for (let i = 0; i < uv.count; i++) { const u = yon > 0 ? uv.getX(i) : 1 - uv.getX(i); uv.setXY(i, 1 - oran + u * oran, v0 + uv.getY(i) * (H / h)); }
    const on = new THREE.Mesh(geo, yon > 0 ? kapiSol : kapiSag); on.position.set((yon * en) / 2, 0, 0); on.receiveShadow = true; g.add(on);
    const govde = new THREE.Mesh(new THREE.BoxGeometry(en, H, 0.16), new THREE.MeshStandardMaterial({ color: 0x8f9880, roughness: 0.7 })); govde.position.set((yon * en) / 2, 0, -0.085); g.add(govde);
    const kenar = new THREE.Mesh(new THREE.BoxGeometry(0.014, H, 0.19), altinM); kenar.position.set(yon * (en - 0.007), 0, -0.082); g.add(kenar);
    const yer = (k: number[], ek: number) => { const x = yon * (en - (GW - k[0]) * p); return { x, y: h / 2 - k[1] * p, r: k[2] * p, z: k[3] * KABARTMA + k[2] * p * ek }; };
    const icinde = (k: { x: number; r: number }) => Math.abs(k.x) - k.r > 0.01;
    g.add(dizi(inciG, inciM, isleme.inci.map(k => yer(k, 0.42)).filter(icinde)));
    g.add(dizi(kristalG, kristalM, isleme.kristal.map((k, i) => ({ ...yer(k, 0.7), d: egik(i), r: yer(k, 0).r * 1.25 })).filter(icinde)));
    g.position.x = -yon * en; return g;
  }

  /* ---- İç duvar: ipek zemin, altın kemer, köşelerde kabartma kanatlar ---- */
  function odaYap() {
    const g = new THREE.Group();
    const duvar = new THREE.Mesh(new THREE.PlaneGeometry(W * 4, H * 2.4), new THREE.MeshPhysicalMaterial({ color: 0xf1ece4, roughness: 0.72, sheen: 0.25, sheenColor: new THREE.Color(0xffffff), normalMap: ipekNormal(W * 9, H * 5.4), normalScale: new THREE.Vector2(0.35, 0.35) }));
    duvar.receiveShadow = true; g.add(duvar);
    const kemer = (ic: number, kal: number, yuk: number) => {
      const x = W / 2 - ic, y = H / 2 - ic, k = 0.96 - (ic - 0.14) * 0.6, s = new THREE.Path();
      s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y - k); s.absellipse(0, y - k, x, k, 0, Math.PI, false); s.lineTo(-x, -y);
      const n = s.getSpacedPoints(260).map(q => new THREE.Vector3(q.x, q.y, 0)); n.pop();
      const e = new THREE.CatmullRomCurve3(n, true, "catmullrom", 0.1), m = new THREE.Mesh(new THREE.TubeGeometry(e, 520, kal, 8, true), altinM);
      m.position.z = yuk; m.castShadow = true; g.add(m);
    };
    kemer(0.15, 0.021, 0.05); kemer(0.225, 0.009, 0.025);
    const km = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1.08, 1.06, 1.03), map: kanatT, normalMap: kanatN, alphaTest: 0.35, roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide, envMapIntensity: 0.9 });
    const cizY = (en: number, sx: number, sy: number) => {
      const boy = en * 740 / 300, geo = new THREE.PlaneGeometry(en, boy, 16, 40), ps = geo.attributes.position as THREE.BufferAttribute;
      // kök duvarda, uçlar duvardan hafif kalkık
      for (let i = 0; i < ps.count; i++) { const u = ps.getX(i) / en + 0.5, v = ps.getY(i) / boy + 0.5; ps.setZ(i, 0.07 + 0.2 * Math.sin(Math.min(1, u * 1.25) * Math.PI) * (1 - 0.35 * v) + 0.12 * v * u); }
      geo.computeVertexNormals();
      const k = new THREE.Group(), m = new THREE.Mesh(geo, km); m.position.set(en / 2, boy / 2, 0); m.castShadow = m.receiveShadow = true; k.add(m);
      const p = en / 450, uygun = (a: number[]) => a[1] < 1065;
      const z = (x: number) => 0.09 + 0.2 * Math.sin(Math.min(1, (x / 450) * 1.25) * Math.PI);
      k.add(dizi(inciG, inciM, isleme.inci.filter(uygun).map(a => ({ x: a[0] * p, y: (1130 - a[1]) * p, r: a[2] * p * 1.12, z: z(a[0]) + a[2] * p * 0.4 }))));
      k.add(dizi(kristalG, kristalM, isleme.kristal.filter(uygun).map((a, i) => ({ x: a[0] * p, y: (1130 - a[1]) * p, r: a[2] * p * 1.15, z: z(a[0]) + 0.02, d: egik(i) }))));
      // ayna: ölçek yerine döndürme ile (ışık doğru kalsın)
      k.scale.set(sx, sy, 1); k.position.set((-sx * W) / 2, (-sy * H) / 2, 0); g.add(k);
    };
    cizY(0.92, 1, 1); cizY(0.92, -1, 1); cizY(0.7, 1, -1); cizY(0.7, -1, -1);
    return g;
  }

  function sil(o: THREE.Object3D) { o.traverse(x => { if (x instanceof THREE.Mesh && ![inciG, kristalG, tuyG].includes(x.geometry)) x.geometry.dispose(); if (x instanceof THREE.InstancedMesh) x.dispose(); }); o.removeFromParent(); }

  function kur() {
    const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return;
    W = w / 100; H = h / 100; r.setSize(w, h);
    kamera.aspect = w / h; kamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(H / 2 / D)); kamera.updateProjectionMatrix();
    sil(kok); kok = new THREE.Group(); sahne.add(kok); kapilar = []; tuyler.length = 0; isim = null;
    const oda = odaYap(); kok.add(oda);
    const c = gunes.shadow.camera; c.left = -W * 0.95; c.right = W * 0.95; c.top = H * 0.72; c.bottom = -H * 0.72; c.near = 1; c.far = 26; c.updateProjectionMatrix();
    if (durum.acik) { durum.z = D; return; }
    // Kapılar ODA kadar önde: açılışta kamera eşikten içeri yürür.
    durum.z = D + ODA;
    const kg = new THREE.Group(); kg.position.z = ODA; kok.add(kg);
    const boy = Math.max(H, (W * 16) / 9);
    kapilar = [kapiYap(1, boy), kapiYap(-1, boy)]; kg.add(...kapilar);
    muhur = muhurYap(boy * 0.0665); muhur.position.set(0, -boy * 0.076, KABARTMA * 0.86); kg.add(muhur);
    for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(tuyG, tuyM); t.visible = false; t.castShadow = true; kg.add(t); tuyler.push(t); }
  }

  function isimKoy() {
    const cv = isimleriCiz(kap.clientWidth, kap.clientHeight); if (!cv) return;
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    isim = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false }));
    isim.position.z = 0.002; isim.renderOrder = 2; (isim.material as THREE.MeshBasicMaterial).depthTest = true; kok.add(isim);
  }

  /* ---- Işık ve çizim ---- */
  const hedef = { x: 0, y: 0 }, su = { x: 0, y: 0 }, saat = new THREE.Timer();
  let kare = 0, dur = false, yavas = 0, sayi = 0, son = 0;
  const isle = () => {
    kare = 0; if (dur) return;
    saat.update(); const t = saat.getElapsed(), simdi = performance.now();
    su.x += (hedef.x - su.x) * 0.06; su.y += (hedef.y - su.y) * 0.06;
    const nefes = durum.acik ? 0 : Math.sin(t * 0.55) * 0.5;
    const oz = durum.z - D;
    gunes.position.set(-5 + su.x * 2.8 + nefes, 5.2 - su.y * 1.8 + nefes * 0.4, 7 + oz); gunes.target.position.set(0, 0, oz * 0.6);
    const pay = durum.acik || durum.aciliyor ? 0 : 1;
    durum.kx += (su.x * 0.34 * pay - durum.kx) * 0.08; durum.ky += (-su.y * 0.2 * pay - durum.ky) * 0.08;
    kamera.position.set(durum.kx, durum.ky, durum.z); kamera.lookAt(0, 0, 0);
    r.render(sahne, kamera);
    // zayıf telefon: çözünürlüğü ve gölgeyi düşür
    if (son && !durum.acik && ++sayi > 12 && sayi < 70) { if (simdi - son > 38) yavas++; if (sayi === 69 && yavas > 28 && dpr > 1) { dpr = 1; r.setPixelRatio(1); r.shadowMap.autoUpdate = false; } }
    son = simdi;
    if (!durum.acik || Math.abs(hedef.x - su.x) + Math.abs(hedef.y - su.y) > 0.004) iste();
  };
  const iste = () => { if (!kare && !dur) kare = requestAnimationFrame(isle); };

  tuval.addEventListener("webglcontextlost", e => { e.preventDefault(); kapat(); bozuldu(); });
  let eskiW = 0, eskiH = 0;
  const goz = new ResizeObserver(() => {
    if (durum.aciliyor || (kap.clientWidth === eskiW && Math.abs(kap.clientHeight - eskiH) < 2)) return;
    eskiW = kap.clientWidth; eskiH = kap.clientHeight; kur(); iste();
  });
  kur(); eskiW = kap.clientWidth; eskiH = kap.clientHeight;
  // gölgelendiricileri açılıştan önce derle: ilk dokunuş takılmasın
  await r.compileAsync(sahne, kamera); tuyler.forEach(t => (t.visible = true)); r.render(sahne, kamera); tuyler.forEach(t => (t.visible = false)); isle();
  kap.append(tuval); goz.observe(kap);
  const gorunur = () => { if (!document.hidden) { son = 0; iste(); } };
  document.addEventListener("visibilitychange", gorunur);

  function kapat() { dur = true; cancelAnimationFrame(kare); goz.disconnect(); document.removeEventListener("visibilitychange", gorunur); gsap.killTweensOf([durum, dalga]); tuval.remove(); r.dispose(); }

  function ac(bitti: () => void) {
    if (durum.aciliyor || durum.acik) return; durum.aciliyor = true; isimKoy();
    const R = muhur.scale.x, z = gsap.timeline({ onComplete: () => {
      durum.acik = true; durum.aciliyor = false; bitti();
      gsap.delayedCall(0.35, () => { kok.children.filter(c => c.position.z === ODA).forEach(sil); if (isim) { const m = isim.material as THREE.MeshBasicMaterial; m.map?.dispose(); m.dispose(); sil(isim); isim = null; } iste(); });
    } });
    muhurIsik.position.set(0, muhur.position.y, ODA + 1.1);
    z.to(muhurIsik, { intensity: 3.2, duration: 0.45, ease: "power2.out" }, 0).to(muhurIsik, { intensity: 0, duration: 0.9, ease: "power1.in" }, 0.6)
      .to(muhur.scale, { x: R * 1.09, y: R * 1.09, z: R * 1.09, duration: 0.35, ease: "power2.out" }, 0)
      .to(muhur.position, { z: 1.15, duration: 1.1, ease: "power2.inOut" }, 0.05)
      .to(muhur.rotation, { z: -Math.PI * 1.15, duration: 1.25, ease: "power2.inOut" }, 0.05)
      .to(muhur.rotation, { y: 0.55, duration: 1.0, ease: "power1.inOut" }, 0.2)
      .to(muhur.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.5, ease: "power2.in" }, 0.85)
      .to(dalga, { value: 1, duration: 2.1, ease: "power1.out" }, 0.25);
    sacilan.forEach((m, i) => { const a = m.userData.a as number, u = 1.5 + ((i * 7) % 5) * 0.35;
      z.to(m.position, { x: Math.cos(a) * u, y: Math.sin(a) * u, z: 0.9, duration: 0.8, ease: "power2.out" }, 0.55); });
    kapilar.forEach((k, i) => z.to(k.rotation, { y: (i ? -1 : 1) * 1.72, duration: 2.15, ease: "power2.inOut" }, 0.85));
    z.to(durum, { z: D, duration: 2.35, ease: "power2.inOut" }, 0.85);
    if (isim) z.to(isim.material, { opacity: 1, duration: 1.2, ease: "power1.out" }, 1.45);
    tuyler.forEach((t, i) => {
      const x = [-1.2, 0.9, -0.35, 1.35, 0.3, -1.45, 0.75][i] * (W / 3.75), y = H * [0.3, 0.36, 0.16, 0.1, 0.42, -0.02, -0.08][i], yon = i % 2 ? -1 : 1, b = 0.5 + (i % 3) * 0.12, bas = 0.75 + i * 0.08;
      t.position.set(x * 0.6, y, 0.7 + (i % 3) * 0.3); t.rotation.set(0.5, 0, i * 1.7); t.scale.setScalar(0.001);
      z.set(t, { visible: true }, bas).to(t.scale, { x: b, y: b, z: b, duration: 0.4 }, bas)
        .to(t.position, { x: x + yon * 0.45, duration: 1.1, ease: "sine.inOut" }, bas).to(t.position, { x: x - yon * 0.25, duration: 1.15, ease: "sine.inOut" }, bas + 1.1)
        .to(t.position, { y: y - 2.3, duration: 2.3, ease: "sine.in" }, bas).to(t.rotation, { z: i * 1.7 + yon * 1.5, x: -0.6, y: yon * 0.8, duration: 2.3, ease: "sine.inOut" }, bas)
        .to(t.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.4 }, bas + 1.9);
    });
    iste();
  }
  return { ac, isikKonumu(x, y) { hedef.x = x; hedef.y = y; iste(); }, kapat };
}

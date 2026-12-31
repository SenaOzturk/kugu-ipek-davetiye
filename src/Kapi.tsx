import { useEffect, useRef, useState, type RefObject } from "react";
import type { Sahne } from "./sahne/sahne";
import { azHareket } from "./lib/bilgi";
import kapi from "./assets/kapi.webp";
import muhur from "./assets/muhur.webp";
import kanat from "./assets/kanat.webp";

/** Kahraman bölümünü (isimler + kuğular) 3D duvara basmak için aynı yerleşimle tuvale çizer. */
function isimleriCiz(w: number, h: number) {
  const kap = document.querySelector<HTMLElement>(".sahne"), c = document.createElement("canvas"), x = c.getContext("2d"); if (!kap || !x) return null;
  const k = Math.min(devicePixelRatio || 1, 2), o = kap.getBoundingClientRect(); c.width = w * k; c.height = h * k; x.scale(k, k); x.textBaseline = "alphabetic";
  document.querySelectorAll<HTMLElement>("[data-isim]").forEach(e => {
    if (e instanceof HTMLImageElement) { const b = e.getBoundingClientRect(); if (e.complete) x.drawImage(e, b.left - o.left, b.top - o.top, b.width, b.height); return; }
    const s = getComputedStyle(e), r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect();
    x.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; x.fillStyle = s.color;
    const m = x.measureText(e.textContent ?? ""); x.fillText(e.textContent ?? "", b.left - o.left, b.top - o.top + (b.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
  });
  return c;
}

type Durum = "kapali" | "aciliyor" | "acik";

export function Kapi({ kaydir, onDokun, onAcildi }: { kaydir: RefObject<HTMLElement | null>; onDokun(): void; onAcildi(): void }) {
  const olmadi = useRef(azHareket), kap = useRef<HTMLDivElement>(null), s = useRef<Sahne | null>(null), dokundu = useRef(false);
  const oynat = useRef<(() => void) | null>(null);
  const [hazir, setHazir] = useState(false), [bekliyor, setBekliyor] = useState(false), [durum, setDurum] = useState<Durum>("kapali");

  useEffect(() => {
    if (azHareket) return;
    let iptal = false;
    const kur = async () => {
      const t = document.createElement("canvas"); if (!t.getContext("webgl2")) return;
      const [{ sahneKur }] = await Promise.all([import("./sahne/sahne"), document.fonts.ready]);
      if (iptal || !kap.current || (dokundu.current && !oynat.current)) return;
      const y = await sahneKur(kap.current, isimleriCiz, () => { s.current = null; setHazir(false); if (dokundu.current && !oynat.current) { setDurum("acik"); onAcildi(); } });
      if (iptal || (dokundu.current && !oynat.current)) return y.kapat();
      s.current = y; setHazir(true);
      if (oynat.current) setTimeout(() => oynat.current?.(), 350); // erken dokunuldu: 3D görünür görünmez aç
    };
    kur().catch(e => console.warn("3D sahne açılamadı, sade kapı kullanılıyor.", e)).finally(() => { olmadi.current = !s.current; if (!s.current) oynat.current?.(); });
    return () => { iptal = true; s.current?.kapat(); s.current = null; };
  }, []);

  // Işık parmağı, imleci ve kaydırmayı izler
  useEffect(() => {
    const isaret = (e: PointerEvent) => s.current?.isikKonumu((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    const el = kaydir.current, kay = () => { if (el) { const o = el.scrollTop / Math.max(1, el.clientHeight); s.current?.isikKonumu(Math.sin(o * 1.1) * 0.4, Math.cos(o * 0.8) * 0.25 - 0.25); } };
    addEventListener("pointermove", isaret, { passive: true }); el?.addEventListener("scroll", kay, { passive: true });
    return () => { removeEventListener("pointermove", isaret); el?.removeEventListener("scroll", kay); };
  }, [kaydir]);

  const ac = () => {
    if (dokundu.current) return; dokundu.current = true; onDokun();
    const bit = () => { setDurum("acik"); onAcildi(); };
    const basla = () => { if (!oynat.current) return; oynat.current = null; clearTimeout(sure); setBekliyor(false); setDurum("aciliyor"); if (s.current) s.current.ac(bit); else setTimeout(bit, azHareket ? 380 : 2900); };
    oynat.current = basla; let sure = 0;
    if (s.current || olmadi.current) basla(); else { setBekliyor(true); sure = window.setTimeout(basla, 3000); } // 3D hâlâ yükleniyorsa en çok 3 sn bekle
  };

  return (
    <div className={`sahne ${durum} ${hazir ? "uc" : "sade"} ${azHareket ? "az" : ""} ${bekliyor ? "bekliyor" : ""}`} onClick={durum === "kapali" ? ac : undefined}>
      <div className="yedek" aria-hidden="true">
        <img className="kose us" src={kanat} alt="" /><img className="kose ud" src={kanat} alt="" /><img className="kose as" src={kanat} alt="" /><img className="kose ad" src={kanat} alt="" />
        <div className="kemer" />
      </div>
      <div className="tuval" ref={kap} />
      {durum !== "acik" && <div className="kapaklar" aria-hidden="true">
        <div className="kapak sol"><img src={kapi} alt="" /></div><div className="kapak sag"><img src={kapi} alt="" /></div><img className="muhur" src={muhur} alt="" />
      </div>}
      {durum !== "acik" && <div className="ac"><span className="su" /><span className="su" /><span className="su" /><button className="dugme" type="button" disabled={durum !== "kapali"}>Davetiyeyi Aç</button></div>}
    </div>
  );
}

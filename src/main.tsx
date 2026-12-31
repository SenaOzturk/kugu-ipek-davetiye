import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Kapi } from "./Kapi";
import { Akis, DavetMetni, Fotograflar, GeriSayim, Hediye, Isimler, Kapanis, Katilim, Konum, Tarih } from "./Bolumler";
import { useMuzik } from "./lib/muzik";
import "./stil.css";

function App() {
  const kaydir = useRef<HTMLElement>(null), [dokundu, setDokundu] = useState(false), [acik, setAcik] = useState(false), muzik = useMuzik();
  useEffect(() => {
    if (!acik || !kaydir.current) return;
    document.getElementById("ad")?.focus({ preventScroll: true });
    const g = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add("gorundu"); g.unobserve(e.target); } }), { root: kaydir.current, rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
    kaydir.current.querySelectorAll(".belir").forEach(e => g.observe(e));
    return () => g.disconnect();
  }, [acik]);
  return (
    <>
      <Kapi kaydir={kaydir} onDokun={() => { setDokundu(true); muzik.bas(); }} onAcildi={() => setAcik(true)} />
      <main className={`kaydir ${acik ? "acik" : ""}`} ref={kaydir} inert={!acik} tabIndex={acik ? 0 : -1}>
        <Isimler /><DavetMetni /><Tarih /><Konum /><GeriSayim /><Akis /><Fotograflar /><Katilim /><Hediye /><Kapanis />
      </main>
      {muzik.varMi && dokundu && <button className="muzik" type="button" aria-label="Müzik" aria-pressed={muzik.caliyor} onClick={muzik.degistir}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /><path className="cizgi" d="M3 3l18 18" /></svg>
      </button>}
    </>
  );
}
createRoot(document.getElementById("kok")!).render(<App />);

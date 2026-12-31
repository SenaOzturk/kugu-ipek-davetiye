import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { DAVET } from "./davet.config";
import { azHareket, iban, iki, tarih, tarihYazi, v, whatsapp, yerHedef } from "./lib/bilgi";
import { takvimeEkle } from "./lib/takvim";
import kugular from "./assets/kugular.webp";
import madalyon from "./assets/madalyon.webp";

const Tuy = () => <svg className="susleme belir" width="160" height="30" viewBox="0 0 160 30" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M2 15H46M114 15H158M50 17C68 21 94 18 112 9" /><path d="M58 18C66 8 88 3 112 9C100 23 76 27 58 18Z" /><path d="M66 19l8-9M74 19.5l9-12M83 19l9-12.5M92 17l8-10M70 19l7 4M79 19.5l7 3M89 18l6 2.5" /></g><circle cx="48" cy="15" r="2.5" fill="currentColor" /></svg>;
const Halka = () => <svg className="susleme belir" width="160" height="30" viewBox="0 0 160 30" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.2"><ellipse cx="80" cy="15" rx="16" ry="4" /><ellipse cx="80" cy="15" rx="34" ry="8" opacity=".8" /><ellipse cx="80" cy="15" rx="54" ry="11.5" opacity=".55" /><ellipse cx="80" cy="15" rx="76" ry="14" opacity=".3" /></g><circle cx="80" cy="14" r="4" fill="currentColor" /></svg>;
const Bolum = ({ ad, sinif = "", sus, children }: { ad: string; sinif?: string; sus?: ReactNode; children: ReactNode }) =>
  <section className={`bolum ${sinif}`} aria-label={ad}>{sus}<h2 className="belir">{ad}</h2>{children}</section>;

export const Isimler = () => (
  <section className="bolum isimler" aria-label="İsimler">
    <h1 id="ad" tabIndex={-1}><span className="satir" data-isim>{DAVET.gelin}</span><span className="ve" data-isim>ve</span><span className="satir" data-isim>{DAVET.damat}</span></h1>
    <img className="kugu" data-isim src={kugular} width={720} height={888} alt="Boyunlarıyla kalp oluşturan iki fildişi kuğu" />
    <p className="asagi">Aşağı kaydırın</p>
  </section>
);

export function DavetMetni() {
  const aile = [[DAVET.gelin, v(DAVET.gelinAilesi)], [DAVET.damat, v(DAVET.damatAilesi)]].filter(a => a[1]);
  return (
    <section className="bolum davet" aria-label="Davet"><Tuy />
      <p className="metin belir">{DAVET.davetMetni}</p>
      {aile.length ? <dl className="aileler belir">{aile.map(([k, a]) => <div key={k}><dt>{k} için</dt><dd>{a}</dd></div>)}</dl> : <p className="aileler belir yakinda">Ailelerimizin isimleri yakında</p>}
    </section>
  );
}

export const Tarih = () => (
  <Bolum ad="Düğün Günümüz">
    <div className="madalyon belir"><img src={madalyon} alt="" width={500} height={500} />
      {tarih ? <div><div className="gun">{tarih.g}</div><div className="ay">{tarih.ay}</div><div className="yil">{tarih.y}</div></div> : <div className="bos">Tarihimiz<br />yakında</div>}
    </div>
    {tarih ? <p className="gunsaat belir">{tarih.hafta}{tarih.saat && `, saat ${tarih.saat}`}</p> : <p className="gunsaat belir yakinda">Günü ve saati burada paylaşacağız.</p>}
    {tarih && <button className="dugme belir" type="button" onClick={takvimeEkle}>Takvime Ekle</button>}
  </Bolum>
);

export const Konum = () => (
  <Bolum ad="Konum" sinif="konum">
    <div className="harita belir">{yerHedef
      ? <iframe title="Mekânın haritası" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${yerHedef}&hl=tr&z=15&output=embed`} />
      : <div className="bos"><Halka /></div>}</div>
    {yerHedef
      ? <div className="belir">{v(DAVET.mekan) && <h3>{DAVET.mekan}</h3>}<address className={v(DAVET.adres) ? "" : "yakinda"}>{v(DAVET.adres) || "Açık adres yakında"}</address>
        <a className="dugme" href={`https://www.google.com/maps/dir/?api=1&destination=${yerHedef}`} target="_blank" rel="noopener">Yol Tarifi Al</a></div>
      : <div className="belir"><h3>Mekânımız yakında</h3><p className="yakinda">Adresi ve yol tarifini burada bulacaksınız.</p></div>}
  </Bolum>
);

export function GeriSayim() {
  const [simdi, setSimdi] = useState(Date.now);
  useEffect(() => { if (!tarih || tarih.an < Date.now()) return; const z = setInterval(() => setSimdi(Date.now()), 1000); return () => clearInterval(z); }, []);
  const k = tarih ? Math.floor((tarih.an - simdi) / 1000) : 0;
  return (
    <Bolum ad="Geri Sayım" sus={<Halka />}>
      <div className="belir genis">{tarih && k > 0
        ? <div className="sayac" role="timer">{([["gün", Math.floor(k / 86400)], ["saat", iki(Math.floor(k / 3600) % 24)], ["dakika", iki(Math.floor(k / 60) % 60)], ["saniye", iki(k % 60)]] as const).map(([a, n]) => <div key={a}><b>{n}</b><span>{a}</span></div>)}</div>
        : <p className="sayacmesaj">{!tarih ? "Tarihimiz belli olunca geri sayım burada başlayacak." : !tarih.saat && simdi < tarih.gunSonu ? "Beklenen gün geldi. Bugün evleniyoruz!" : "Mutluluğumuza ortak olduğunuz için teşekkür ederiz."}</p>}</div>
    </Bolum>
  );
}

export function Akis() {
  const p = DAVET.program.filter(x => v(x.baslik));
  return <Bolum ad="Günün Akışı" sus={<Tuy />}>{p.length
    ? <ol className="akis belir">{p.map((x, i) => <li key={i}><span className={v(x.saat) ? "s" : "s yakinda"}>{v(x.saat) || "yakında"}</span><span className="b">{x.baslik}</span></li>)}</ol>
    : <p className="belir yakinda">Programı yakında paylaşacağız.</p>}</Bolum>;
}

export function Fotograflar() {
  const f = DAVET.fotograflar.filter(x => v(x.src)), d = useRef<HTMLDialogElement>(null), x0 = useRef(0), [n, setN] = useState(0);
  if (!f.length) return null;
  const git = (i: number) => setN((i + f.length) % f.length), ad = (i: number) => v(f[i].aciklama) || `Fotoğraf ${i + 1}`;
  return (
    <Bolum ad="Bizden Kareler">
      <div className="galeri belir">{f.map((x, i) => <button key={i} type="button" aria-label={`${ad(i)}, büyüt`} onClick={() => { setN(i); d.current?.showModal(); }}><img src={x.src} alt="" loading="lazy" /></button>)}</div>
      <dialog ref={d} aria-label="Fotoğraf" onClick={e => { if (e.target === d.current) d.current?.close(); }} onKeyDown={e => { if (e.key === "ArrowLeft") git(n - 1); if (e.key === "ArrowRight") git(n + 1); }}
        onTouchStart={e => { x0.current = e.touches[0].clientX; }} onTouchEnd={e => { const m = e.changedTouches[0].clientX - x0.current; if (Math.abs(m) > 50) git(n + (m < 0 ? 1 : -1)); }}>
        <img src={f[n].src} alt={ad(n)} />
        {f.length > 1 && <button className="once" type="button" aria-label="Önceki fotoğraf" onClick={() => git(n - 1)}>‹</button>}
        <button className="kapat" type="button" aria-label="Kapat" onClick={() => d.current?.close()}>×</button>
        {f.length > 1 && <button className="sonra" type="button" aria-label="Sonraki fotoğraf" onClick={() => git(n + 1)}>›</button>}
      </dialog>
    </Bolum>
  );
}

export function Katilim() {
  const [ad, setAd] = useState(""), [d, setD] = useState<"" | "evet" | "hayir">(""), [kisi, setKisi] = useState(1), [not, setNot] = useState(""), [dene, setDene] = useState(false), [gitti, setGitti] = useState(false);
  const adRef = useRef<HTMLInputElement>(null), dRef = useRef<HTMLInputElement>(null);
  if (!whatsapp) return <Bolum ad="Katılım"><p className="belir yakinda">Katılım yanıtlarınızı yakında buradan alacağız.</p></Bolum>;
  const adYok = dene && !ad.trim(), dYok = dene && !d;
  const git = (e: HTMLElement | null) => { e?.focus({ preventScroll: true }); e?.closest("div,fieldset")?.scrollIntoView({ block: "center", behavior: azHareket ? "auto" : "smooth" }); };
  const gonder = (e: FormEvent) => {
    e.preventDefault(); setDene(true);
    if (!ad.trim()) return git(adRef.current);
    if (!d) return git(dRef.current);
    const m = [`${DAVET.gelin} ve ${DAVET.damat} düğünü için katılım yanıtı`, "", `Ad soyad: ${ad.trim()}`, `Durum: ${d === "evet" ? "Katılıyorum" : "Katılamıyorum"}`,
      ...(d === "evet" ? [`Kişi sayısı: ${kisi}`] : []), ...(not.trim() ? [`Not: ${not.trim()}`] : [])].join("\n");
    const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(m)}`, w = window.open(url, "_blank");
    if (w) w.opener = null; else location.href = url;
    setGitti(true);
  };
  return (
    <Bolum ad="Katılım" sinif="katilim">
      <form className="belir" noValidate onSubmit={gonder}>
        <div><label htmlFor="adsoyad">Ad soyad</label>
          <input ref={adRef} className="alan" id="adsoyad" autoComplete="name" maxLength={80} value={ad} onChange={e => setAd(e.target.value)} aria-invalid={adYok} aria-describedby="h-ad" required />
          {adYok && <p className="hata" id="h-ad">Adınızı ve soyadınızı yazın.</p>}</div>
        <fieldset><legend>Katılım durumunuz</legend>
          <div className="secim">
            <label><input ref={dRef} type="radio" name="durum" checked={d === "evet"} onChange={() => setD("evet")} /><span>Katılıyorum</span></label>
            <label><input type="radio" name="durum" checked={d === "hayir"} onChange={() => setD("hayir")} /><span>Katılamıyorum</span></label>
          </div>{dYok && <p className="hata">Katılıp katılamayacağınızı seçin.</p>}</fieldset>
        {d !== "hayir" && <div><label htmlFor="kisi">Kişi sayısı</label><select className="alan" id="kisi" value={kisi} onChange={e => setKisi(+e.target.value)}>{Array.from({ length: 10 }, (_, i) => <option key={i}>{i + 1}</option>)}</select></div>}
        <div><label htmlFor="not">Notunuz (isteğe bağlı)</label><textarea className="alan" id="not" maxLength={400} value={not} onChange={e => setNot(e.target.value)} /></div>
        <button className="dugme" type="submit">WhatsApp ile Gönder</button>
        <p className="bilgi" role="status">{gitti ? "WhatsApp açıldı. Yanıtınızın ulaşması için mesajı gönderin." : "Mesajınız hazırlanır, göndermek size kalır."}</p>
      </form>
    </Bolum>
  );
}

export function Hediye() {
  const [m, setM] = useState("");
  if (!iban) return null;
  const kopyala = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(iban); ok = true; } catch {
      const t = document.createElement("textarea"); t.value = iban; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
      try { ok = document.execCommand("copy"); } catch { /* elle seçilir */ } t.remove();
    }
    setM(ok ? "IBAN kopyalandı" : "Kopyalanamadı. IBAN'a basılı tutup seçin."); setTimeout(() => setM(""), 4000);
  };
  return <Bolum ad="Hediye Hesabı" sinif="hediye" sus={<Halka />}><p className="belir">{v(DAVET.hediye.hesapSahibi)}</p><p className="iban belir">{iban.replace(/(.{4})(?=.)/g, "$1 ")}</p>
    <button id="kopyala" className="dugme belir" type="button" onClick={kopyala}>IBAN'ı Kopyala</button><p className="durum" role="status">{m}</p></Bolum>;
}

export const Kapanis = () => (
  <section className="bolum kapanis" aria-label="Kapanış">
    <img className="kugu belir" src={kugular} width={720} height={888} alt="" />
    <p className="soz belir">{DAVET.kapanis}</p>
    <p className="imza belir">{DAVET.gelin} <span className="ve">ve</span> {DAVET.damat}</p>
    <p className={`t belir ${tarih ? "" : "yakinda"}`}>{tarihYazi || "Tarihimiz yakında"}</p>
  </section>
);

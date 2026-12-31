import { DAVET } from "../davet.config";

/** Boş ya da [köşeli parantezli] değer "henüz belli değil" sayılır. */
export const v = (x?: string) => { const s = (x ?? "").trim(); return !s || /^\[.*\]$/.test(s) ? "" : s; };
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
export const iki = (n: number | string) => String(n).padStart(2, "0");

/** Türkiye saati (UTC+3) */
export const tarih = (() => {
  const t = v(DAVET.tarih).match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); if (!t) return null;
  const g = +t[1], a = +t[2], y = +t[3], d = new Date(Date.UTC(y, a - 1, g));
  if (d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
  const s = v(DAVET.saat).match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/), gece = d.getTime() - 3 * 36e5;
  return { g, a, y, ay: AYLAR[a - 1], hafta: GUNLER[d.getUTCDay()], saat: s ? `${iki(s[1])}:${s[2]}` : "", an: gece + (s ? (+s[1] * 60 + +s[2]) * 6e4 : 0), gunSonu: gece + 864e5 };
})();
export const tarihYazi = tarih ? `${tarih.g} ${tarih.ay} ${tarih.y}` : "";

export const whatsapp = (() => {
  const n = v(DAVET.whatsapp).replace(/\D/g, "").replace(/^00/, "");
  return /^0\d{10}$/.test(n) ? "9" + n : /^5\d{9}$/.test(n) ? "90" + n : n;
})();
export const iban = v(DAVET.hediye.iban).replace(/\s/g, "").toUpperCase();
export const yerHedef = encodeURIComponent([v(DAVET.mekan), v(DAVET.adres)].filter(Boolean).join(", "));
export const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

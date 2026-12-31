import { DAVET } from "../davet.config";
import { tarih, v } from "./bilgi";

const kacis = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
const utc = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
const katla = (satir: string) => { // satır başına en çok 75 bayt
  let c = "", n = 0;
  for (const h of satir) { const b = new TextEncoder().encode(h).length; if (n + b > 73) { c += "\r\n "; n = 1; } c += h; n += b; }
  return c;
};

export function takvimeEkle() {
  if (!tarih) return;
  const t = tarih, gun = (ek: number) => new Date(Date.UTC(t.y, t.a - 1, t.g + ek)).toISOString().slice(0, 10).replace(/-/g, "");
  const yer = [v(DAVET.mekan), v(DAVET.adres)].filter(Boolean).join(", ");
  const s = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Davetiye//TR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:${gun(0)}-dugun@davetiye`, `DTSTAMP:${utc(Date.now())}`,
    ...(t.saat ? [`DTSTART:${utc(t.an)}`] : [`DTSTART;VALUE=DATE:${gun(0)}`, `DTEND;VALUE=DATE:${gun(1)}`]),
    `SUMMARY:${kacis(`${DAVET.gelin} ve ${DAVET.damat} Düğünü`)}`, ...(yer ? [`LOCATION:${kacis(yer)}`] : []), "END:VEVENT", "END:VCALENDAR"];
  const u = URL.createObjectURL(new Blob([s.map(katla).join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: u, download: "dugun.ics" });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4);
}

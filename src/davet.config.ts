/* ============================================================
   DAVETİYE BİLGİLERİ: yalnızca bu dosyayı değiştirin.
   Henüz belli olmayanları "" (boş) bırakın; ekranda zarif bir
   "yakında" metni görünür ya da ilgili bölüm gizlenir.
   ============================================================ */
export interface Davet {
  gelin: string; damat: string; tarih: string; saat: string; mekan: string; adres: string;
  gelinAilesi: string; damatAilesi: string; davetMetni: string;
  program: { saat: string; baslik: string }[];
  whatsapp: string; muzik: string;
  fotograflar: { src: string; aciklama?: string }[];
  hediye: { hesapSahibi: string; iban: string };
  kapanis: string; siteAdresi: string;
}

export const DAVET: Davet = {
  gelin: "Sena",
  damat: "Alperen",

  tarih: "",                 // GG.AA.YYYY   örnek yazım: "05.09.2027"
  saat: "",                  // SS:DD        örnek yazım: "19:30"

  mekan: "",                 // Mekân adı
  adres: "",                 // Açık adres (harita ve yol tarifi bunu kullanır)

  gelinAilesi: "",           // Sena'nın ailesi
  damatAilesi: "",           // Alperen'in ailesi

  davetMetni: "Ailelerimizle birlikte, bu özel günümüzde sizi de aramızda görmekten mutluluk duyarız.",

  program: [                 // Saat boşsa yanında "yakında" yazar
    { saat: "", baslik: "Nikâh" },
    { saat: "", baslik: "Kokteyl" },
    { saat: "", baslik: "Kutlama" },
  ],

  whatsapp: "",              // Yanıtların geleceği numara: "05XX XXX XX XX"
  muzik: "",                 // Telifsiz mp3, public klasörüne konur: "muzik/sarki.mp3"

  fotograflar: [],           // { src: "foto/1.webp", aciklama: "Kısa tarif" }  (public klasöründe)

  hediye: { hesapSahibi: "", iban: "" },   // Boşsa bölüm gizlenir

  kapanis: "Sizi aramızda görmek en güzel hediyemiz.",

  siteAdresi: "https://senaozturk.github.io/kugu-ipek-davetiye/",            // Yayın adresi. WhatsApp kapak görseli için gerekir: "https://.../"
};

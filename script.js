import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  updateDoc,
  doc,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiL0jVwUZFLhM3ZWwo5mv-m335vRgWF-I",
  authDomain: "stok-takip-3db16.firebaseapp.com",
  projectId: "stok-takip-3db16",
  storageBucket: "stok-takip-3db16.firebasestorage.app",
  messagingSenderId: "542118640158",
  appId: "1:542118640158:web:c8273b3fe0f71da7624c0f"
};

// Yetkili giriş şifresi (İstediğin şifreyle değiştirebilirsin)
const YETKILI_SIFRE = "MSKU2026";
const YETKI_ANAHTARI = "msku_biyo_yetkili_mod";

const BIYO_NOTLAR = [
  "Agaroz jel elektroforezinde DNA parçaları boyutlarına göre ayrılır.",
  "Enzimler aktivasyon enerjisini düşürerek biyokimyasal tepkimeleri hızlandırır.",
  "Tampon çözeltiler pH değişimlerine direnç göstererek reaksiyon ortamını dengeler.",
  "Işığa duyarlı reaktifler fotooksidasyonu önlemek için koyu cam veya folyo içinde saklanır.",
  "Higroskopik tuzlar nem çekip topaklanmaması için desikatör veya kuru ortamda tutulur."
];

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const stokKoleksiyonu = collection(db, "kimyasallar");

// DOM Elemanları
const uygulamaKabugu = document.getElementById("uygulama-kabugu");
const modRozet = document.getElementById("mod-rozet");
const btnSifrePortali = document.getElementById("btn-sifre-portali");

const heroModEtiket = document.getElementById("hero-mod-etiket");
const heroBaslik = document.getElementById("hero-baslik");
const heroAciklama = document.getElementById("hero-aciklama");
const izlemeEglenceBari = document.getElementById("izleme-eglence-bari");
const yetkiliDurumBari = document.getElementById("yetkili-durum-bari");
const btnBiyoNot = document.getElementById("btn-biyo-not");
const biyoNotMetin = document.getElementById("biyo-not-metin");
const listeModEtiket = document.getElementById("liste-mod-etiket");

// Şifre Portalı Elemanları
const portalKatmani = document.getElementById("sifre-portali-katmani");
const portalKapatBtn = document.getElementById("portal-kapat-btn");
const btnSifreyiGiriniz = document.getElementById("btn-sifreyi-giriniz");
const portalSifreForm = document.getElementById("portal-sifre-form");
const portalSifreInput = document.getElementById("portal-sifre-input");
const portalHataMetni = document.getElementById("portal-hata-metni");

// Yetkili Modu Elemanları
const yonetimFormBolumu = document.getElementById("yonetim-form-bolumu");
const islemlerBaslik = document.getElementById("islemler-baslik");
const form = document.getElementById("kimyasal-form");
const formGovde = document.getElementById("form-govde");
const formGizleBtn = document.getElementById("form-gizle-btn");
const saklamaInput = document.getElementById("saklama");
const laboratuvarInput = document.getElementById("laboratuvar");
const ekleyenInput = document.getElementById("ekleyen");
const aramaInput = document.getElementById("arama");
const siralamaSec = document.getElementById("siralama-sec");
const listeBody = document.getElementById("stok-listesi");
const goruntulenenSayiEl = document.getElementById("goruntulenen-sayi");

const toplamStokEl = document.getElementById("toplam-stok");
const acilmisSayiEl = document.getElementById("acilmis-sayi");
const kapaliSayiEl = document.getElementById("kapali-sayi");
const girissizSayiEl = document.getElementById("girissiz-sayi");

const ozetKutular = document.querySelectorAll(".ozet-kutu");
const saklamaChipleri = document.querySelectorAll(".saklama-chip");
const csvIndirBtn = document.getElementById("csv-indir-btn");
const btnSiparisUst = document.getElementById("btn-siparis-ust");

const btnHakkinda = document.getElementById("btn-hakkinda");
const btnKullanim = document.getElementById("btn-kullanim");
const bilgiModal = document.getElementById("bilgi-modal");
const modalKutu = bilgiModal.querySelector(".modal-kutu");
const modalBaslik = document.getElementById("modal-baslik");
const modalIcerik = document.getElementById("modal-icerik");
const modalKapat = document.getElementById("modal-kapat");
const toastAlani = document.getElementById("toast-alani");

let tumKimyasallar = [];
let aktifKategoriFiltresi = "hepsi"; // hepsi | acilmis | kapali | girissiz
let yetkiliMi = sessionStorage.getItem(YETKI_ANAHTARI) === "1";
let biyoNotIndex = 0;

function labDegeriGetir(item) {
  return item.laboratuvar || item.konum || "";
}

function escapeHtml(metin) {
  return String(metin || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formuluBicimlendir(formul) {
  if (!formul) return "-";
  const guvenli = escapeHtml(formul);
  return guvenli.replace(/([A-Za-z\)])(\d+)/g, "$1<sub>$2</sub>");
}

function bildirimGoster(mesaj, tur = "basari") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${tur}`;
  const ikon = tur === "hata" ? "⚠️" : tur === "bilgi" ? "🧬" : "✅";
  toast.innerHTML = `<span>${ikon}</span><span>${escapeHtml(mesaj)}</span>`;
  toastAlani.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("gizleniyor");
    setTimeout(() => toast.remove(), 320);
  }, 3200);
}

// Rastgele Biyo-Not (İzleme Modu)
btnBiyoNot.addEventListener("click", () => {
  biyoNotIndex = (biyoNotIndex + 1) % BIYO_NOTLAR.length;
  biyoNotMetin.classList.remove("not-degisti");
  void biyoNotMetin.offsetWidth;
  biyoNotMetin.textContent = BIYO_NOTLAR[biyoNotIndex];
  biyoNotMetin.classList.add("not-degisti");
});

// İzleme Modu / Yetkili Modu Görünüm & Tasarım Senkronizasyonu
function modGorunumunuGuncelle(animasyonluYetkili = false) {
  if (yetkiliMi) {
    document.body.classList.remove("mod-izleme");
    document.body.classList.add("mod-yetkili");

    modRozet.textContent = "🔓 Yetkili Modu";
    modRozet.className = "yetki-rozet yetki-acik";
    btnSifrePortali.textContent = "🚪 İzleme Moduna Dön";

    heroModEtiket.textContent = "⚙️ YETKİLİ OPERASYON & STOK YÖNETİMİ";
    heroBaslik.textContent = "Laboratuvar Stok Kontrol & Kayıt Paneli";
    heroAciklama.textContent = "Yeni reaktif ekle, açılış ve giriş tarihlerini güncelle, stok miktarlarını düzenle ve sipariş metni oluştur.";
    izlemeEglenceBari.classList.add("gizli-bolum");
    yetkiliDurumBari.classList.remove("gizli-bolum");
    listeModEtiket.textContent = "YETKİLİ STOK YÖNETİM TABLOSU";

    yonetimFormBolumu.classList.remove("gizli-bolum");
    yonetimFormBolumu.setAttribute("aria-hidden", "false");
    btnSiparisUst.classList.remove("gizli-bolum");
    islemlerBaslik.classList.remove("gizli-bolum");

    if (animasyonluYetkili) {
      yonetimFormBolumu.classList.remove("yetkili-giris");
      void yonetimFormBolumu.offsetWidth;
      yonetimFormBolumu.classList.add("yetkili-giris");
    }
  } else {
    document.body.classList.remove("mod-yetkili");
    document.body.classList.add("mod-izleme");

    modRozet.textContent = "🔭 İzleme Modu";
    modRozet.className = "yetki-rozet yetki-kilitli";
    btnSifrePortali.textContent = "🔐 Şifre Girişi";

    heroModEtiket.textContent = "🌿 BİYOLOJİK GÖZLEM & KEŞİF EKRANI";
    heroBaslik.textContent = "Laboratuvar Reaktifleri ve Kimyasal Envanter Kontrol Merkezi";
    heroAciklama.textContent = "Tampon çözeltiler, enzimler, boyalar ve kimyasal stoklarını keyifle keşfet; kartlara tıklayarak açılış ve giriş durumlarına göre filtrele.";
    izlemeEglenceBari.classList.remove("gizli-bolum");
    yetkiliDurumBari.classList.add("gizli-bolum");
    listeModEtiket.textContent = "GÖZLENEBİLİR STOK KATALOĞU";

    yonetimFormBolumu.classList.add("gizli-bolum");
    yonetimFormBolumu.classList.remove("yetkili-giris");
    yonetimFormBolumu.setAttribute("aria-hidden", "true");
    btnSiparisUst.classList.add("gizli-bolum");
    islemlerBaslik.classList.add("gizli-bolum");
  }

  filtrele();
}

// Bulanık Arka Plan & Amblem Şifre Portalını Aç
function sifrePortaliniAc() {
  uygulamaKabugu.classList.add("arka-plan-bulanik");
  portalKatmani.classList.add("acik");
  portalKatmani.setAttribute("aria-hidden", "false");

  btnSifreyiGiriniz.style.display = "inline-flex";
  portalSifreForm.classList.add("gizli-form");
  portalSifreForm.classList.remove("goster-form");
  portalSifreInput.value = "";
  portalHataMetni.style.display = "none";
}

// Portalı Kapat ve İzleme Modunda Kal
function sifrePortaliniKapat() {
  portalKatmani.classList.remove("acik");
  portalKatmani.setAttribute("aria-hidden", "true");
  uygulamaKabugu.classList.remove("arka-plan-bulanik");
}

// Portal içindeki "Şifreyi Giriniz" butonuna basılınca şifre giriş alanını aç
btnSifreyiGiriniz.addEventListener("click", () => {
  btnSifreyiGiriniz.style.display = "none";
  portalSifreForm.classList.remove("gizli-form");
  void portalSifreForm.offsetWidth;
  portalSifreForm.classList.add("goster-form");
  portalSifreInput.focus();
});

// Şifre doğrulama -> Yetkili Modu
portalSifreForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (portalSifreInput.value === YETKILI_SIFRE) {
    yetkiliMi = true;
    sessionStorage.setItem(YETKI_ANAHTARI, "1");
    sifrePortaliniKapat();
    modGorunumunuGuncelle(true);
    bildirimGoster("Şifre doğrulandı! Yetkili Modu açıldı.");
  } else {
    portalHataMetni.style.display = "block";
    portalSifreInput.select();
  }
});

portalKapatBtn.addEventListener("click", sifrePortaliniKapat);

// Üst butonu: Yetkili modundaysa İzleme Moduna döner, değilse Şifre Portalını açar
btnSifrePortali.addEventListener("click", () => {
  if (yetkiliMi) {
    yetkiliMi = false;
    sessionStorage.removeItem(YETKI_ANAHTARI);
    modGorunumunuGuncelle(false);
    bildirimGoster("İzleme Moduna geçildi.", "bilgi");
  } else {
    sifrePortaliniAc();
  }
});

// Form Daralt / Genişlet
formGizleBtn.addEventListener("click", () => {
  const acikMi = formGovde.style.display !== "none";
  formGovde.style.display = acikMi ? "none" : "block";
  formGizleBtn.textContent = acikMi ? "Formu Aç ▼" : "Formu Daralt ▲";
  formGizleBtn.setAttribute("aria-expanded", String(!acikMi));
});

// Modal Yönetimi
function modalAc(baslik, htmlIcerik, ekstraSinif = "") {
  modalBaslik.textContent = baslik;
  modalIcerik.innerHTML = htmlIcerik;
  modalKutu.className = "modal-kutu" + (ekstraSinif ? ` ${ekstraSinif}` : "");
  bilgiModal.classList.add("acik");
  bilgiModal.setAttribute("aria-hidden", "false");
}

function modalKapatFn() {
  bilgiModal.classList.remove("acik");
  bilgiModal.setAttribute("aria-hidden", "true");
}

// Tehlike Sınıfı Rozet Bilgisi
function tehlikeRozetiOlustur(tehlike) {
  const deger = tehlike || "Standart";
  const harita = {
    "Standart": { sinif: "tehlike-standart", ikon: "🟢" },
    "Yanıcı": { sinif: "tehlike-yanici", ikon: "🔥" },
    "Aşındırıcı": { sinif: "tehlike-asindirici", ikon: "🧪" },
    "Toksik": { sinif: "tehlike-toksik", ikon: "☠️" },
    "Biyolojik Tehlike": { sinif: "tehlike-biohazard", ikon: "☣️" },
    "Işığa Duyarlı": { sinif: "tehlike-isik", ikon: "🌑" }
  };
  const bilgi = harita[deger] || harita["Standart"];
  return `<span class="tehlike-rozet ${bilgi.sinif}">${bilgi.ikon} ${escapeHtml(deger)}</span>`;
}

// Sipariş Modalı (Yetkili Modu)
function siparisModaliAc(varsayilanSecimIdx = "") {
  if (!yetkiliMi) {
    sifrePortaliniAc();
    return;
  }

  const secenekler = tumKimyasallar
    .map(
      (item, idx) =>
        `<option value="${idx}">${escapeHtml(item.ad)} (${escapeHtml(item.formul || "-")}) — ${escapeHtml(item.marka || "-")} [${escapeHtml(item.miktar || "-")}]</option>`
    )
    .join("");

  modalAc(
    "🛒 Laboratuvar Sipariş Talebi",
    `
      <p>Tükenen veya azalan reaktifler için hızlıca resmi sipariş metni hazırlayabilirsiniz:</p>
      <div class="siparis-form-satir">
        <label for="siparis-kimyasal-sec">Envanterden Seç (İsteğe Bağlı)</label>
        <select id="siparis-kimyasal-sec">
          <option value="">-- Listeden seç veya aşağıya manuel yaz --</option>
          ${secenekler}
        </select>
      </div>
      <div class="siparis-form-satir">
        <label for="siparis-ad-input">Talep Edilen Reaktif &amp; Miktar</label>
        <input type="text" id="siparis-ad-input" placeholder="Örn. Etidyum Bromür — 10 mL (Sigma-Aldrich)">
      </div>
      <div class="siparis-form-satir">
        <label for="siparis-not-input">Laboratuvar / Proje Notu</label>
        <input type="text" id="siparis-not-input" placeholder="Örn. Moleküler Biyoloji Lab. için">
      </div>
      <div class="siparis-not-kutusu" id="siparis-ozet-metin">Sipariş metni burada hazırlanacak.</div>
      <div class="form-gonder">
        <button type="button" id="siparis-kopyala-btn" class="birincil-btn">📋 Sipariş Metnini Kopyala</button>
      </div>
    `
  );

  const secEl = document.getElementById("siparis-kimyasal-sec");
  const adInputEl = document.getElementById("siparis-ad-input");
  const notInputEl = document.getElementById("siparis-not-input");
  const ozetMetinEl = document.getElementById("siparis-ozet-metin");
  const kopyalaBtn = document.getElementById("siparis-kopyala-btn");

  function metniGuncelle() {
    const talep = adInputEl.value.trim() || "Belirtilmedi";
    const notDegeri = notInputEl.value.trim();
    const tarih = new Date().toLocaleDateString("tr-TR");
    ozetMetinEl.textContent =
      `MSKÜ Biyoloji Bölümü — Biyo-Envanter Sipariş Talebi (${tarih})\n` +
      `Kalem: ${talep}` +
      (notDegeri ? `\nNot: ${notDegeri}` : "");
  }

  secEl.addEventListener("change", () => {
    if (secEl.value === "") return;
    const secilen = tumKimyasallar[Number(secEl.value)];
    if (secilen) {
      const lab = labDegeriGetir(secilen);
      adInputEl.value = `${secilen.ad || ""} (${secilen.formul || "-"}) — ${secilen.marka || "-"} [${secilen.miktar || "-"}]`;
      if (lab) {
        notInputEl.value = `${lab} stoğu yenileme`;
      }
      metniGuncelle();
    }
  });

  if (varsayilanSecimIdx !== "") {
    secEl.value = String(varsayilanSecimIdx);
    secEl.dispatchEvent(new Event("change"));
  }

  adInputEl.addEventListener("input", metniGuncelle);
  notInputEl.addEventListener("input", metniGuncelle);
  metniGuncelle();

  kopyalaBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(ozetMetinEl.textContent);
      bildirimGoster("Sipariş metni panoya kopyalandı.");
    } catch {
      bildirimGoster("Otomatik kopyalanamadı, metni seçerek kopyalayabilirsiniz.", "hata");
    }
  });
}

// Düzenleme & Açılış Tarihi Modalı (Yetkili Modu)
function duzenleModaliAc(item, odakAcilisTarihi = false) {
  if (!yetkiliMi) {
    sifrePortaliniAc();
    return;
  }

  const bugunStr = new Date().toISOString().slice(0, 10);
  const mevcutLab = labDegeriGetir(item);

  modalAc(
    `✏️ Kayıt Güncelle: ${item.ad || ""}`,
    `
      <form id="duzenle-form" class="duzenle-form-grid">
        <div class="siparis-form-satir">
          <label for="duz-miktar">Güncel Miktar (mL / µL / g)</label>
          <input type="text" id="duz-miktar" value="${escapeHtml(item.miktar || "")}" required>
        </div>
        <div class="siparis-form-satir">
          <label for="duz-tehlike">Biyogüvenlik / Tehlike Sınıfı</label>
          <select id="duz-tehlike">
            <option value="Standart">🟢 Standart / Düşük Risk</option>
            <option value="Yanıcı">🔥 Yanıcı / Parlayıcı</option>
            <option value="Aşındırıcı">🧪 Aşındırıcı / Asit-Baz</option>
            <option value="Toksik">☠️ Toksik / Mutajen</option>
            <option value="Biyolojik Tehlike">☣️ Biyolojik Tehlike (Biohazard)</option>
            <option value="Işığa Duyarlı">🌑 Işığa / Neme Duyarlı</option>
          </select>
        </div>
        <div class="siparis-form-satir">
          <label for="duz-giris-tarihi">Depoya Giriş Tarihi</label>
          <input type="date" id="duz-giris-tarihi" value="${escapeHtml(item.girisTarihi || "")}">
        </div>
        <div class="siparis-form-satir">
          <label for="duz-acilis-tarihi">Malzeme Açılış Tarihi (Sonradan Girilebilir)</label>
          <div class="tarih-hizli-satir">
            <input type="date" id="duz-acilis-tarihi" value="${escapeHtml(item.acilisTarihi || "")}">
            <button type="button" id="bugun-acilis-btn" class="sekme-btn" title="Bugünün tarihini yaz">Bugün</button>
          </div>
        </div>
        <div class="siparis-form-satir">
          <label for="duz-saklama">Saklama Koşulu</label>
          <input type="text" id="duz-saklama" value="${escapeHtml(item.saklama || "")}" required>
        </div>
        <div class="siparis-form-satir">
          <label for="duz-laboratuvar">Bulunduğu Laboratuvar</label>
          <input type="text" id="duz-laboratuvar" value="${escapeHtml(mevcutLab)}" placeholder="Örn. Moleküler Biyoloji Lab." required>
        </div>
        <div class="siparis-form-satir duz-tam-satir">
          <label for="duz-ekleyen">Sisteme Giren Kişi</label>
          <input type="text" id="duz-ekleyen" value="${escapeHtml(item.ekleyen || "")}" placeholder="Kişi adı soyadı">
        </div>
        <div class="form-gonder">
          <button type="submit" class="birincil-btn">💾 Değişiklikleri Kaydet</button>
        </div>
      </form>
    `
  );

  document.getElementById("duz-tehlike").value = item.tehlike || "Standart";

  const acilisInput = document.getElementById("duz-acilis-tarihi");
  document.getElementById("bugun-acilis-btn").addEventListener("click", () => {
    acilisInput.value = bugunStr;
    acilisInput.focus();
  });

  if (odakAcilisTarihi) {
    if (!acilisInput.value) {
      acilisInput.value = bugunStr;
    }
    acilisInput.focus();
  }

  document.getElementById("duzenle-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const yeniLab = document.getElementById("duz-laboratuvar").value.trim();
    try {
      await updateDoc(doc(db, "kimyasallar", item.id), {
        miktar: document.getElementById("duz-miktar").value.trim(),
        tehlike: document.getElementById("duz-tehlike").value,
        girisTarihi: document.getElementById("duz-giris-tarihi").value,
        acilisTarihi: document.getElementById("duz-acilis-tarihi").value,
        saklama: document.getElementById("duz-saklama").value.trim(),
        laboratuvar: yeniLab,
        konum: yeniLab,
        ekleyen: document.getElementById("duz-ekleyen").value.trim()
      });
      modalKapatFn();
      bildirimGoster(`"${item.ad}" kaydı güncellendi.`);
    } catch (err) {
      console.error("Güncelleme hatası:", err);
      bildirimGoster("Güncelleme sırasında bir hata oluştu.", "hata");
    }
  });
}

btnSiparisUst.addEventListener("click", () => siparisModaliAc());

btnHakkinda.addEventListener("click", () => {
  modalAc(
    "🔬 Sistem Hakkında",
    `
      <div class="modal-hero-banner">
        <div class="modal-hero-etiket">MSKÜ BİYOLOJİ BÖLÜMÜ</div>
        <h3>Biyo-Envanter Takip Sistemi</h3>
        <p>İzleme modunda envanter listesi herkes tarafından görüntülenir; yetkili modunda ise kimyasal ekleme, düzenleme, silme ve sipariş işlemleri yapılır.</p>
      </div>

      <div class="modal-ozet-serit">
        <span>🔭 İzleme Modu</span>
        <span>🔓 Yetkili Modu</span>
        <span>📊 Toplam ${tumKimyasallar.length} Aktif Kayıt</span>
      </div>
    `
  );
});

btnKullanim.addEventListener("click", () => {
  modalAc(
    "📖 Laboratuvar Kullanım Kılavuzu",
    `
      <div class="kitap-sahnesi">
        <div class="kitap-kapak-on" aria-hidden="true">
          <div class="kapak-arma">🧬</div>
          <span class="kapak-ust">MSKÜ BİYOLOJİ BÖLÜMÜ</span>
          <h3>Biyo-Envanter<br>Kullanım Kılavuzu</h3>
          <div class="kapak-cizgi"></div>
          <p>İzleme ve Yetkili Mod Rehberi</p>
        </div>

        <div class="kitap-acik-yayilim">
          <div class="kitap-sayfa kitap-sol-sayfa">
            <div class="sayfa-ust-etiket">İZLEME MODU &amp; ŞİFRE PORTALI</div>
            <div class="kitap-adimlar">
              <div class="kilavuz-adim">
                <div class="adim-no">01</div>
                <div class="adim-icerik">
                  <h4>İzleme Modu</h4>
                  <p>Öğrenciler ve ziyaretçiler form görmeden yalnızca stok özetini ve güncel kimyasal listesini görüntüler.</p>
                </div>
              </div>

              <div class="kilavuz-adim">
                <div class="adim-no">02</div>
                <div class="adim-icerik">
                  <h4>Şifre Girişi</h4>
                  <p><strong>Şifre Girişi</strong> butonuna basıldığında arka plan bulanıklaşır, okul amblemi belirginleşir ve <strong>Şifreyi Giriniz</strong> butonu açılır.</p>
                </div>
              </div>
            </div>
            <div class="sayfa-alt-no">— 1 —</div>
          </div>

          <div class="kitap-sayfa kitap-sag-sayfa">
            <div class="sayfa-ust-etiket">YETKİLİ MODU</div>
            <div class="kitap-adimlar">
              <div class="kilavuz-adim">
                <div class="adim-no">03</div>
                <div class="adim-icerik">
                  <h4>Kimyasal Ekleme &amp; Düzenleme</h4>
                  <p>Doğru şifre girildiğinde ekleme formu ve satır işlem butonları (🔓 açılış tarihi, ✏️ düzenleme, 🛒 sipariş, 🗑️ silme) açılır.</p>
                </div>
              </div>

              <div class="kilavuz-adim">
                <div class="adim-no">04</div>
                <div class="adim-icerik">
                  <h4>İzleme Moduna Dönüş</h4>
                  <p>İşlemler bittiğinde üstteki <strong>İzleme Moduna Dön</strong> butonu ile izleme ekranına geri dönebilirsiniz.</p>
                </div>
              </div>
            </div>
            <div class="sayfa-alt-no">— 2 —</div>
          </div>
        </div>
      </div>
    `,
    "kitap-modu"
  );
});

modalKapat.addEventListener("click", modalKapatFn);
bilgiModal.addEventListener("click", (e) => {
  if (e.target === bilgiModal) modalKapatFn();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (bilgiModal.classList.contains("acik")) {
      modalKapatFn();
    } else if (portalKatmani.classList.contains("acik")) {
      sifrePortaliniKapat();
    }
  }
});

function tarihiFormatla(tarihStr, bosMetin = "Belirtilmemiş") {
  if (!tarihStr) return bosMetin;
  const parcalar = tarihStr.split("-");
  if (parcalar.length !== 3) return tarihStr;
  const [yil, ay, gun] = parcalar;
  return `${gun}.${ay}.${yil}`;
}

function ozetleriGuncelle(kayitlar) {
  toplamStokEl.textContent = kayitlar.length;
  acilmisSayiEl.textContent = kayitlar.filter((i) => Boolean(i.acilisTarihi)).length;
  kapaliSayiEl.textContent = kayitlar.filter((i) => !i.acilisTarihi).length;
  girissizSayiEl.textContent = kayitlar.filter((i) => !i.girisTarihi).length;
}

function tabloyuCiz(kayitlar) {
  listeBody.innerHTML = "";
  goruntulenenSayiEl.textContent = kayitlar.length;
  const sutunSayisi = yetkiliMi ? 7 : 6;

  if (kayitlar.length === 0) {
    listeBody.innerHTML = `
      <tr>
        <td colspan="${sutunSayisi}" class="bos-liste-hucre">
          🧬 Seçili filtrelere uygun reaktif veya kimyasal kaydı bulunamadı.
        </td>
      </tr>
    `;
    return;
  }

  kayitlar.forEach((item) => {
    const satir = document.createElement("tr");
    const acilmisMi = Boolean(item.acilisTarihi);

    if (acilmisMi) {
      satir.classList.add("malzeme-acilmis");
    }

    const acilisRozetHtml = acilmisMi
      ? `<span class="acilis-rozet acilis-evet">🔓 Açıldı: ${tarihiFormatla(item.acilisTarihi)}</span>`
      : `<span class="acilis-rozet acilis-hayir">🔒 Açılış tarihi yok</span>`;

    const labBilgisi = labDegeriGetir(item);
    const labSatiri = labBilgisi ? `<div class="konum-alt">🏥 ${escapeHtml(labBilgisi)}</div>` : "";
    const girenKisi = item.ekleyen ? `👤 Giren: ${escapeHtml(item.ekleyen)}` : "👤 Giren: Belirtilmemiş";
    const markaMetni = item.marka ? ` • ${escapeHtml(item.marka)}` : "";
    const orijinalIndex = tumKimyasallar.findIndex((k) => k.id === item.id);

    const islemHucreHtml = yetkiliMi
      ? `
        <td>
          <div class="islem-grubu">
            <button type="button" class="mini-btn acilis-btn" title="Açılış tarihi ekle / güncelle">🔓</button>
            <button type="button" class="mini-btn duzenle-btn" title="Kaydı düzenle">✏️</button>
            <button type="button" class="mini-btn siparis-mini-btn" title="Bu kimyasal için sipariş metni hazırla">🛒</button>
            <button type="button" class="mini-btn sil-btn" title="Kaydı sil">🗑️</button>
          </div>
        </td>
      `
      : "";

    satir.innerHTML = `
      <td>
        <div class="hucre-ana">${escapeHtml(item.ad || "")}</div>
        <div class="hucre-alt">${girenKisi}${markaMetni}</div>
      </td>
      <td>${tehlikeRozetiOlustur(item.tehlike)}</td>
      <td class="formul-hucre">${formuluBicimlendir(item.formul)}</td>
      <td><span class="miktar-rozet">${escapeHtml(item.miktar || "-")}</span></td>
      <td>
        <div class="tarih-satir">📥 Giriş: <strong>${tarihiFormatla(item.girisTarihi)}</strong></div>
        <div class="tarih-alt-rozet">${acilisRozetHtml}</div>
      </td>
      <td>
        <div>${escapeHtml(item.saklama || "-")}</div>
        ${labSatiri}
      </td>
      ${islemHucreHtml}
    `;

    if (yetkiliMi) {
      satir.querySelector(".acilis-btn").addEventListener("click", () => duzenleModaliAc(item, true));
      satir.querySelector(".duzenle-btn").addEventListener("click", () => duzenleModaliAc(item, false));
      satir.querySelector(".siparis-mini-btn").addEventListener("click", () => siparisModaliAc(orijinalIndex));
      satir.querySelector(".sil-btn").addEventListener("click", async () => {
        const onay = confirm(`"${item.ad}" kaydını laboratuvar stoğundan silmek istediğinize emin misiniz?`);
        if (!onay) return;

        try {
          await deleteDoc(doc(db, "kimyasallar", item.id));
          bildirimGoster(`"${item.ad}" envanterden silindi.`, "bilgi");
        } catch (err) {
          console.error("Silme hatası:", err);
          bildirimGoster("Silme işlemi başarısız oldu.", "hata");
        }
      });
    }

    listeBody.appendChild(satir);
  });
}

function filtrele() {
  const aranan = aramaInput.value.trim().toLowerCase();
  const sirala = siralamaSec.value;

  let filtrelenmis = tumKimyasallar.filter((item) => {
    if (aktifKategoriFiltresi === "acilmis" && !item.acilisTarihi) return false;
    if (aktifKategoriFiltresi === "kapali" && Boolean(item.acilisTarihi)) return false;
    if (aktifKategoriFiltresi === "girissiz" && Boolean(item.girisTarihi)) return false;

    if (!aranan) return true;

    return [
      item.ad,
      item.marka,
      item.formul,
      item.saklama,
      item.miktar,
      item.tehlike,
      labDegeriGetir(item),
      item.ekleyen
    ].some((alan) => (alan || "").toLowerCase().includes(aranan));
  });

  if (sirala === "ad") {
    filtrelenmis = [...filtrelenmis].sort((a, b) => (a.ad || "").localeCompare(b.ad || "", "tr"));
  } else if (sirala === "giris") {
    filtrelenmis = [...filtrelenmis].sort((a, b) => {
      if (!a.girisTarihi && !b.girisTarihi) return 0;
      if (!a.girisTarihi) return 1;
      if (!b.girisTarihi) return -1;
      return b.girisTarihi.localeCompare(a.girisTarihi);
    });
  } else if (sirala === "acilis") {
    filtrelenmis = [...filtrelenmis].sort((a, b) => {
      if (!a.acilisTarihi && !b.acilisTarihi) return 0;
      if (!a.acilisTarihi) return 1;
      if (!b.acilisTarihi) return -1;
      return b.acilisTarihi.localeCompare(a.acilisTarihi);
    });
  }

  tabloyuCiz(filtrelenmis);
}

ozetKutular.forEach((kutu) => {
  const sec = () => {
    aktifKategoriFiltresi = kutu.dataset.filtre;
    ozetKutular.forEach((k) => k.classList.remove("aktif-filtre"));
    kutu.classList.add("aktif-filtre");
    filtrele();
  };

  kutu.addEventListener("click", sec);
  kutu.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      sec();
    }
  });
});

saklamaChipleri.forEach((chip) => {
  chip.addEventListener("click", () => {
    saklamaInput.value = chip.dataset.deger;
    saklamaInput.focus();
  });
});

csvIndirBtn.addEventListener("click", () => {
  if (tumKimyasallar.length === 0) {
    bildirimGoster("İndirilecek stok kaydı bulunmuyor.", "hata");
    return;
  }

  const basliklar = [
    "Kimyasal Adi",
    "Marka",
    "Tehlike Sinifi",
    "Formul",
    "Miktar",
    "Depoya Giris Tarihi",
    "Acilis Tarihi",
    "Saklama Kosulu",
    "Bulundugu Laboratuvar",
    "Sisteme Giren Kisi"
  ];

  const satirlar = tumKimyasallar.map((item) => [
    item.ad || "",
    item.marka || "",
    item.tehlike || "Standart",
    item.formul || "",
    item.miktar || "",
    tarihiFormatla(item.girisTarihi, ""),
    tarihiFormatla(item.acilisTarihi, "Acilmadi"),
    item.saklama || "",
    labDegeriGetir(item),
    item.ekleyen || ""
  ]);

  const csvIcerik = [basliklar, ...satirlar]
    .map((satir) => satir.map((hucre) => `"${String(hucre).replace(/"/g, '""')}"`).join(";"))
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvIcerik], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `msku-biyo-envanter-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  bildirimGoster("Stok listesi Excel (CSV) olarak indirildi.");
});

// Yetkili Modu: Yeni Kayıt Ekleme
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!yetkiliMi) {
    sifrePortaliniAc();
    return;
  }

  const ekleyenDegeri = ekleyenInput.value.trim();
  const labDegeri = laboratuvarInput.value.trim();

  const yeniKimyasal = {
    ad: document.getElementById("ad").value.trim(),
    marka: document.getElementById("marka").value.trim(),
    formul: document.getElementById("formul").value.trim(),
    miktar: document.getElementById("miktar").value.trim(),
    tehlike: document.getElementById("tehlike").value,
    girisTarihi: document.getElementById("giris-tarihi").value,
    acilisTarihi: "",
    saklama: saklamaInput.value.trim(),
    laboratuvar: labDegeri,
    konum: labDegeri,
    ekleyen: ekleyenDegeri,
    olusturulmaTarihi: Date.now()
  };

  try {
    await addDoc(stokKoleksiyonu, yeniKimyasal);
    form.reset();
    if (ekleyenDegeri) {
      ekleyenInput.value = ekleyenDegeri;
    }
    bildirimGoster(`"${yeniKimyasal.ad}" (${labDegeri}) envantere eklendi.`);
  } catch (err) {
    console.error("Ekleme hatası:", err);
    bildirimGoster("Kayıt eklenirken bir sorun oluştu. Firestore bağlantısını kontrol edin.", "hata");
  }
});

aramaInput.addEventListener("input", filtrele);
siralamaSec.addEventListener("change", filtrele);

// Firestore Canlı Dinleyici
const sorgu = query(stokKoleksiyonu, orderBy("olusturulmaTarihi", "desc"));
onSnapshot(
  sorgu,
  (snapshot) => {
    tumKimyasallar = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));
    ozetleriGuncelle(tumKimyasallar);
    filtrele();
  },
  (err) => {
    console.error("Veri okuma hatası:", err);
    const sutunSayisi = yetkiliMi ? 7 : 6;
    listeBody.innerHTML = `<tr><td colspan="${sutunSayisi}" class="bos-liste-hucre">Veriler yüklenemedi. Firestore veritabanı bağlantısını kontrol edin.</td></tr>`;
  }
);

modGorunumunuGuncelle(false);
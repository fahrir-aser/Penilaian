/* kunci-kelas.js — Proteksi password untuk halaman "Kelas & Siswa".
   Password TIDAK disimpan di sini; hanya hash PBKDF2-SHA256 (dengan salt). */
(function () {
  "use strict";
  const KUNCI = { salt: "b7308eae78887920c09b72a870c8a954", iter: 210000, hash: "aa4d8b524d50c784ea240c58eca91c5b12f426d49b372c2816f24633f2992f38" };
  const DURASI_BUKA_MS = 10 * 60 * 1000;   // otomatis terkunci lagi setelah 10 menit
  const MAKS_SALAH = 5, JEDA_MS = 30 * 1000;

  let bukaSampai = 0, salah = 0, terkunciSampai = 0, modalAktif = false;
  const terbuka = () => Date.now() < bukaSampai;

  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  const dariHex = s => new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));

  async function cekPassword(teks) {
    if (!window.crypto || !crypto.subtle) throw new Error("NO_CRYPTO");
    const kunci = await crypto.subtle.importKey("raw", new TextEncoder().encode(teks.trim().toUpperCase()), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: dariHex(KUNCI.salt), iterations: KUNCI.iter, hash: "SHA-256" }, kunci, 256);
    const a = hex(bits), b = KUNCI.hash;
    let beda = a.length ^ b.length;                       // pembanding waktu-konstan
    for (let i = 0; i < Math.max(a.length, b.length); i++) beda |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    return beda === 0;
  }

  /* ---------- Tampilan dialog ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .kk-latar{position:fixed;inset:0;z-index:99999;background:rgba(7,19,24,.62);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
  .kk-kotak{width:100%;max-width:370px;background:#fff;border-radius:18px;padding:24px 22px 20px;box-shadow:0 24px 60px -12px rgba(0,0,0,.45);border-top:5px solid #0d9488;font-family:inherit}
  .kk-ikon{width:46px;height:46px;border-radius:14px;background:#ecfdf5;color:#0f766e;display:flex;align-items:center;justify-content:center;margin:0 auto 10px}
  .kk-kotak h3{margin:0 0 4px;text-align:center;font-size:17px;color:#0f172a}
  .kk-kotak p{margin:0 0 14px;text-align:center;font-size:12.5px;color:#475569;line-height:1.45}
  .kk-kotak input{width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:15px;outline:none}
  .kk-kotak input:focus{border-color:#0d9488;box-shadow:0 0 0 3px rgba(13,148,136,.18)}
  .kk-pesan{min-height:18px;margin:8px 0 2px;font-size:12.5px;font-weight:600;color:#b91c1c;text-align:center}
  .kk-tombol{display:flex;gap:8px;margin-top:8px}
  .kk-tombol button{flex:1;padding:10px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:700;font-size:13.5px;cursor:pointer}
  .kk-tombol button.kk-ok{background:linear-gradient(120deg,#0d9488,#14b8a6);color:#fff;border-color:#0f766e}
  .kk-tombol button:disabled{opacity:.6;cursor:wait}
  @keyframes kk-goyang{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
  .kk-goyang{animation:kk-goyang .3s}`;
  document.head.appendChild(css);

  const IKON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  /* Tampilkan dialog; mengembalikan Promise<true|false> */
  function mintaPassword() {
    if (terbuka()) return Promise.resolve(true);
    if (modalAktif) return Promise.resolve(false);
    modalAktif = true;
    return new Promise(selesai => {
      const latar = document.createElement("div");
      latar.className = "kk-latar";
      latar.innerHTML = '<div class="kk-kotak" role="dialog" aria-modal="true" aria-labelledby="kkJudul">' +
        '<div class="kk-ikon">' + IKON + '</div><h3 id="kkJudul">Kelas &amp; Siswa Terkunci</h3>' +
        '<p>Masukkan password untuk mengubah data kelas dan siswa.</p>' +
        '<input type="password" id="kkIsi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Password" />' +
        '<div class="kk-pesan" id="kkPesan" role="alert"></div>' +
        '<div class="kk-tombol"><button type="button" id="kkBatal">Batal</button><button type="button" class="kk-ok" id="kkOk">Buka</button></div></div>';
      document.body.appendChild(latar);
      const isi = latar.querySelector("#kkIsi"), pesan = latar.querySelector("#kkPesan");
      const ok = latar.querySelector("#kkOk"), batal = latar.querySelector("#kkBatal"), kotak = latar.firstChild;
      const tutup = hasil => { document.removeEventListener("keydown", tombol, true); latar.remove(); modalAktif = false; selesai(hasil); };
      const tombol = e => { if (e.key === "Escape") { e.preventDefault(); tutup(false); } };
      document.addEventListener("keydown", tombol, true);
      const gagal = teks => { pesan.textContent = teks; kotak.classList.remove("kk-goyang"); void kotak.offsetWidth; kotak.classList.add("kk-goyang"); isi.select(); };

      async function kirim() {
        if (Date.now() < terkunciSampai) {
          return gagal("Terlalu banyak percobaan. Coba lagi " + Math.ceil((terkunciSampai - Date.now()) / 1000) + " detik lagi.");
        }
        if (!isi.value.trim()) return gagal("Password belum diisi.");
        ok.disabled = true; ok.textContent = "Memeriksa...";
        let benar = false;
        try { benar = await cekPassword(isi.value); }
        catch (err) {
          ok.disabled = false; ok.textContent = "Buka";
          return gagal(err.message === "NO_CRYPTO" ? "Buka aplikasi lewat https atau localhost agar password bisa diperiksa." : "Terjadi kesalahan saat memeriksa password.");
        }
        ok.disabled = false; ok.textContent = "Buka";
        if (benar) { salah = 0; bukaSampai = Date.now() + DURASI_BUKA_MS; return tutup(true); }
        salah++;
        if (salah >= MAKS_SALAH) { salah = 0; terkunciSampai = Date.now() + JEDA_MS; return gagal("Password salah. Dikunci sementara 30 detik."); }
        gagal("Password salah. Sisa percobaan: " + (MAKS_SALAH - salah) + ".");
      }
      ok.addEventListener("click", kirim);
      batal.addEventListener("click", () => tutup(false));
      isi.addEventListener("keydown", e => { if (e.key === "Enter") kirim(); });
      latar.addEventListener("mousedown", e => { if (e.target === latar) tutup(false); });
      isi.focus();
    });
  }

  /* ---------- Penjaga fungsi ---------- */
  const TAB = { beranda: "tabBeranda", kelas: "tabKelas", input: "tabInput", analisis: "tabAnalisis" };
  const HALAMAN = { beranda: "pageBeranda", kelas: "pageKelas", input: "pageInput", analisis: "pageAnalisis" };
  function pulihTabAktif() {            // kembalikan sorotan menu ke halaman yang sedang tampil
    const aktif = Object.keys(HALAMAN).find(k => !document.getElementById(HALAMAN[k])?.classList.contains("hidden")) || "beranda";
    Object.keys(TAB).forEach(k => document.getElementById(TAB[k])?.classList.toggle("active", k === aktif));
  }

  /* Fungsi yang mengubah data kelas / siswa */
  const FUNGSI_UBAH = [
    "tambahKelasPeriode", "editKelasPeriode", "hapusKelasPeriode",
    "tambahSiswa", "editSiswa", "hapusSiswa", "hapusSemuaSiswaKelasIni",
    "konfirmasiSimpanPasteSiswa", "salinSiswaDariPeriodeLain",
    "simpanUrutanKelas", "simpanUrutanSiswa"
  ];

  function pasang() {
    const asli = window.switchPage;
    if (typeof asli !== "function") return console.warn("kunci-kelas: switchPage tidak ditemukan");

    window.switchPage = function (halaman) {
      if (halaman !== "kelas") { bukaSampai = 0; return asli.apply(this, arguments); }   // keluar dari Kelas = kunci lagi
      if (terbuka()) return asli.apply(this, arguments);
      const args = arguments, self = this;
      mintaPassword().then(ok => { if (ok) asli.apply(self, args); else pulihTabAktif(); });
    };

    FUNGSI_UBAH.forEach(nama => {
      const f = window[nama];
      if (typeof f !== "function") return;
      window[nama] = function () {
        if (terbuka()) return f.apply(this, arguments);
        const args = arguments, self = this;
        mintaPassword().then(ok => { if (ok) f.apply(self, args); });
      };
    });

    /* Tempel (paste) daftar siswa dari Excel */
    const tempel = window.onPasteSiswaExcel;
    if (typeof tempel === "function") {
      window.onPasteSiswaExcel = function (e) {
        if (terbuka()) return tempel.apply(this, arguments);
        if (e && e.preventDefault) e.preventDefault();
        mintaPassword();
      };
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasang);
  else pasang();
})();

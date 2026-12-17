/* pengaturan.js — Menu Pengaturan: mapel per kelas (tambah, ubah, hapus, geser, isi dari Excel).
   Dipasang di index.html setelah kunci-kelas.js. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const rapi = s => String(s || "").trim().replace(/\s+/g, " ").toUpperCase();
  const dasar = ["AL-QUR'AN HADITS", "AQIDAH AKHLAK", "FIQIH", "SKI"];
  const mts = [...dasar, "BAHASA ARAB", "PKN", "BAHASA INDONESIA", "MATEMATIKA", "IPA", "IPS", "BAHASA INGGRIS", "PJOK", "TIK", "SBK", "BIMBINGAN BAHASA INGGRIS", "BTQ"];
  const ma = [...dasar, "PKN", "BAHASA INDONESIA", "BAHASA ARAB", "MATEMATIKA WAJIB", "BAHASA INGGRIS", "PJOK", "EKONOMI", "SOSIOLOGI", "SEJARAH UMUM", "FISIKA"];
  const EXCEL = {
    "X.MA": [...ma, "GEOGRAFI", "KIMIA", "BIOLOGI", "INFORMATIKA", "MULOK QAWAID", "PRAKARYA"],
    "XI.1.MA": [...ma, "GEOGRAFI", "KIMIA", "BIOLOGI", "SENI BUDAYA", "BAHASA INGGRIS TL", "BAHASA ARAB TL", "MULOK QAWAID", "PRAKARYA"],
    "XI.2.MA": [...ma, "GEOGRAFI", "KIMIA", "BIOLOGI", "BAHASA INGGRIS TL", "BAHASA ARAB TL", "SENI BUDAYA", "MULOK QAWAID", "PRAKARYA"],
    "XII.MA": [...ma, "BAHASA ARAB TL", "BAHASA INGGRIS TL", "KIMIA", "BIOLOGI", "SENI BUDAYA", "GEOGRAFI", "INFORMATIKA", "MULOK QAWAID", "PRAKARYA"]
  };
  ["VII.1", "VII.2", "VIII.1", "VIII.2", "IX.1", "IX.2", "IX.3"].forEach(k => EXCEL[k] = mts);
  const SAMA = { "FIKIH": "FIQIH", "IPA TERPADU": "IPA", "IPS TERPADU": "IPS", "SENI BUDAYA": "SBK" };
  const cariExcel = kls => {
    const n = v => rapi(v).replace(/KELAS|[\s.\-]/g, "");
    const k = Object.keys(EXCEL).find(x => n(x) === n(kls) || n(x) === n(kls) + "MA");
    return k ? EXCEL[k] : null;
  };

  const css = document.createElement("style");
  css.textContent = `
  .pm-panel{grid-column:1/-1;min-width:0}
  .pm-isi{display:grid;grid-template-columns:minmax(0,230px) minmax(0,1fr);gap:16px;align-items:start}
  .pm-isi select,.pm-isi input{width:100%;box-sizing:border-box}
  .pm-kiri{display:flex;flex-direction:column;gap:10px}
  .pm-daftar .siswa-chip{display:flex;align-items:center;gap:8px}
  .pm-daftar .pm-nama{flex:1;min-width:0;overflow-wrap:anywhere;font-weight:700}
  @media(max-width:700px){.pm-isi{grid-template-columns:minmax(0,1fr)}}
  @media(max-width:899px){#pageKelas .controls>.field{flex:0 0 auto!important;height:auto!important;min-height:0!important}}

  /* ===== Pemilih mapel ===== */
  .pm-modal{position:fixed;inset:0;z-index:99998;background:rgba(7,19,24,.6);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:14px}
  .pm-kotak{width:100%;max-width:520px;max-height:88vh;display:flex;flex-direction:column;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px -12px rgba(0,0,0,.5)}
  .pm-kotak header{padding:14px 18px;background:linear-gradient(120deg,#7c3aed,#ec4899);color:#fff;font-weight:800;font-size:15px}
  .pm-kotak .pm-badan{padding:12px 14px;display:flex;flex-direction:column;gap:10px;min-height:0;flex:1}
  .pm-kotak input[type=search],.pm-kotak select{width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:14px}
  .pm-baris{display:flex;gap:8px}.pm-baris select{flex:1}
  .pm-pilihan{overflow-y:auto;overscroll-behavior:contain;flex:1;display:grid;gap:6px;align-content:start;padding-right:2px}
  .pm-pilihan label{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid #e9d5ff;border-radius:12px;background:#faf5ff;font-weight:700;font-size:13.5px;cursor:pointer}
  .pm-pilihan label:has(input:checked){background:#ede9fe;border-color:#7c3aed}
  .pm-pilihan input{width:20px;height:20px;accent-color:#7c3aed;flex-shrink:0}
  .pm-kotak footer{display:flex;gap:8px;padding:12px 14px;border-top:1px solid #e2e8f0}
  .pm-kotak footer button,.pm-baris button{flex:1;padding:12px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:800;font-size:13.5px;cursor:pointer}
  .pm-kotak footer .pm-ok{background:linear-gradient(120deg,#7c3aed,#ec4899);color:#fff;border-color:#7c3aed}
  .pm-kosong{padding:18px;text-align:center;color:#64748b;font-size:13px}
  /* ===== Satu halaman: dua kartu menu, isi muncul sebagai dropdown ===== */
  #pageKelas .pm-sembunyi{display:none!important}
  .pm-menu{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) auto auto;gap:12px;margin-bottom:14px}
  .pm-kartu{display:flex;align-items:center;gap:12px;padding:14px 16px;border:0;border-radius:20px;color:#fff;text-align:left;cursor:pointer;min-height:70px;font-family:inherit;box-shadow:0 16px 28px -18px rgba(15,23,42,.6);transition:transform .18s,box-shadow .18s,filter .18s}
  .pm-kartu:hover{transform:translateY(-2px);filter:brightness(1.06)}
  .pm-kartu b{display:block;font-size:15px}
  .pm-kartu small{display:block;margin-top:2px;opacity:.9;font-weight:500;font-size:11.5px}
  .pm-k1{background:linear-gradient(135deg,#0d9488,#22c55e)}
  .pm-k2{background:linear-gradient(135deg,#6366f1,#d946ef)}
  .pm-kartu.on{outline:3px solid rgba(255,255,255,.75);outline-offset:-7px}
  .pm-ikon{width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.22);display:grid;place-items:center;flex-shrink:0}
  .pm-panah{margin-left:auto;flex-shrink:0;transition:transform .2s}
  .pm-kartu.on .pm-panah{transform:rotate(180deg)}
  .pm-sandi{background:linear-gradient(135deg,#0d9488,#0f766e)}
  .pm-kunci{border:0;border-radius:20px;padding:0 18px;min-height:70px;background:linear-gradient(135deg,#f97316,#ef4444);color:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;box-shadow:0 16px 28px -18px rgba(15,23,42,.6)}
  .pm-grup{animation:pm-muncul .22s ease-out}
  @keyframes pm-muncul{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
  /* daftar panjang discroll di dalam kotaknya, bukan memanjangkan halaman */
  #pageKelas .daftar-vertikal-list{max-height:52vh;overflow-y:auto;overscroll-behavior:contain;padding-right:4px}
  /* warna khas tiap panel */
  html body #pageKelas .sub-panel-header,html body #pageKelas .sub-panel-header h5{color:#fff!important}
  html body #pageKelas .sub-panel:nth-child(1) .sub-panel-header{background:linear-gradient(120deg,#0d9488,#22c55e)!important}
  html body #pageKelas .sub-panel:nth-child(2) .sub-panel-header{background:linear-gradient(120deg,#2563eb,#06b6d4)!important}
  html body #pageKelas .sub-panel.pm-panel .sub-panel-header{background:linear-gradient(120deg,#7c3aed,#ec4899)!important}
  .pm-daftar .siswa-chip{background:linear-gradient(90deg,#faf5ff,#fff)!important;border:1px solid #e9d5ff!important}
  @media(max-width:700px){
    .pm-menu{grid-template-columns:1fr}
    .pm-kunci{min-height:48px}
    html body #pageKelas .siswa-input-top-grid{grid-template-columns:minmax(0,1fr)}
    #pageKelas .daftar-vertikal-list{max-height:58vh}
    #pageKelas .icon-btn{min-width:40px;min-height:40px}
  }`;

  document.head.appendChild(css);

  const panel = document.createElement("div");
  panel.className = "sub-panel sub-panel-modern pm-panel";
  panel.innerHTML = `<div class="sub-panel-header"><h5>3. Mata Pelajaran per Kelas</h5></div>
    <div class="sub-panel-body pm-isi">
      <div class="pm-kiri">
        <div class="field"><label>Pilih Kelas</label><select id="pmKelas"></select></div>
        <div class="field"><label>Mapel Baru</label><input type="text" id="pmBaru" placeholder="Nama mapel..." /></div>
        <button type="button" class="primary" id="pmTambah">+ Tambah Mapel</button>
        <button type="button" id="pmPilih">Pilih dari daftar mapel</button>
        <button type="button" id="pmRapi">Rapikan huruf KAPITAL</button>
        <button type="button" id="pmExcel">Isi sesuai daftar Excel</button>
        <button type="button" class="primary" id="pmExcelSemua">Samakan SEMUA kelas dengan Excel</button>
      </div>
      <div><div id="pmInfo" style="font-weight:700;margin-bottom:8px"></div><div style="display:flex;gap:8px;margin-bottom:8px"><button type="button" id="pmKunciSemua">Kunci semua</button><button type="button" id="pmBukaSemua">Buka semua</button></div><div id="pmDaftar" class="daftar-vertikal-list pm-daftar"></div></div>
    </div>`;
  /* Susunan satu halaman: dua kartu menu; klik untuk membuka/menutup isinya */
  (function susunMenu() {
    const grupKelas = document.querySelector("#pageKelas .kelola-grid-2");
    if (!grupKelas) return;
    const grupMapel = document.createElement("div");
    grupMapel.className = "pm-grup pm-sembunyi";
    grupMapel.appendChild(panel);
    grupKelas.after(grupMapel);
    grupKelas.classList.add("pm-grup", "pm-sembunyi");
    const panah = '<svg class="pm-panah" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
    const menu = document.createElement("div");
    menu.className = "pm-menu";
    menu.innerHTML =
      `<button type="button" class="pm-kartu pm-k1" data-grup="kelas" aria-expanded="false"><span class="pm-ikon">${KN.ikon(false).replace("17", "24").replace("17", "24")}</span><span><b>Atur Kelas &amp; Siswa</b><small>Tambah kelas, daftar siswa</small></span>${panah}</button>` +
      `<button type="button" class="pm-kartu pm-k2" data-grup="mapel" aria-expanded="false"><span class="pm-ikon">${KN.ikon(true).replace("17", "24").replace("17", "24")}</span><span><b>Atur Mapel &amp; Kunci</b><small>Mapel per kelas, kunci nilai</small></span>${panah}</button>` +
      `<button type="button" class="pm-naik" title="Salin siswa ke kelas yang lebih tinggi untuk tahun ajaran baru">Naikkan Kelas</button>` +
      `<button type="button" class="pm-kunci pm-sandi" title="Buat / ganti password">Password</button>` +
      `<button type="button" class="pm-kunci" title="Kunci Pengaturan sekarang">Kunci</button>`;
    grupKelas.before(menu);
    const kartu = [...menu.querySelectorAll(".pm-kartu")];
    let aktif = "";
    const tampil = g => {
      aktif = aktif === g ? "" : g;
      grupKelas.classList.toggle("pm-sembunyi", aktif !== "kelas");
      grupMapel.classList.toggle("pm-sembunyi", aktif !== "mapel");
      kartu.forEach(b => { const on = b.dataset.grup === aktif; b.classList.toggle("on", on); b.setAttribute("aria-expanded", on); });
      if (aktif === "mapel") render();
      if (aktif) (aktif === "kelas" ? grupKelas : grupMapel).scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    kartu.forEach(b => b.onclick = () => tampil(b.dataset.grup));
    menu.querySelector(".pm-naik").onclick = () => window.naikkanKelas();
    menu.querySelector(".pm-sandi").onclick = () => kelolaSandi();
    menu.querySelector(".pm-kunci:not(.pm-sandi)").onclick = () => { window.kunciPengaturanSekarang?.(); window.switchPage?.("beranda"); };
  })();

  window.mapelExcelKelas = kls => { const d = cariExcel(kls); return d ? [...d] : null; };
  const periode = () => ensurePeriodeData();
  const kelasPilih = () => $("pmKelas").value;
  const daftarMapel = () => kelasPilih() ? getKelasConfig(kelasPilih(), periode()).subjects : [];

  function render() {
    const sel = $("pmKelas"); if (!sel) return;
    const semua = periode().kelasOrder || [], lama = sel.value;
    sel.innerHTML = "";
    semua.forEach(k => sel.add(new Option(k, k)));
    if (semua.includes(lama)) sel.value = lama;
    const list = daftarMapel(), box = $("pmDaftar");
    $("pmInfo").textContent = sel.value ? `Daftar Mapel ${sel.value} (${list.length})` : "Belum ada kelas.";
    box.innerHTML = "";
    list.forEach((m, i) => {
      const d = document.createElement("div");
      d.className = "siswa-chip";
      d.dataset.geser = "mapel";
      d.dataset.nama = m;
      d.innerHTML = `<span class="geser-handle" title="Tahan lalu geser">⠿</span><span class="pm-nama"></span>
        <div class="chip-actions"><button type="button" class="icon-btn edit-icon-btn" title="Ubah nama">${ICON_EDIT}</button>
        <button type="button" class="icon-btn delete-icon-btn" title="Hapus">${ICON_DELETE}</button></div>`;
      d.querySelector(".pm-nama").textContent = `${i + 1}. ${m}`;
      d.querySelector(".edit-icon-btn").onclick = () => window.editMapel(i);
      d.querySelector(".delete-icon-btn").onclick = () => window.hapusMapel(i);
      const kunci = KN.awalan(awalan(m));
      const g = document.createElement("button");
      g.type = "button";
      g.className = "icon-btn";
      g.title = kunci.length ? "Terkunci: " + kunci.map(k => k.split("__")[5]).join(", ") + ". Klik untuk membuka." : "Terbuka. Klik untuk mengunci SAS dan analisis.";
      g.style.color = kunci.length ? "#b91c1c" : "#15803d";
      g.innerHTML = KN.ikon(kunci.length > 0);
      g.onclick = () => kunci.length ? buka(kunci) : kunciMapel([m]);
      d.querySelector(".chip-actions").prepend(g);
      if (kunci.length) {
        const info = document.createElement("small");
        info.style.cssText = "display:block;color:#b91c1c;font-weight:600";
        info.textContent = "Terkunci: " + kunci.map(k => k.split("__")[5]).join(", ");
        d.querySelector(".pm-nama").appendChild(info);
      }
      box.appendChild(d);
    });
  }

  const awalan = m => `${getPeriodeKey()}__${kelasPilih()}__${m}__`;
  /* Buka kunci mapel memakai sesi Pengaturan (password hanya diminta saat membuka menu Pengaturan, tiap 6 jam) */
  async function buka(keys) {
    const SS = window.SandiServer;
    const token = SS && SS.token();
    if (!token) { window.kunciPengaturanSekarang?.(); return window.switchPage?.("kelas"); }   // sesi habis -> minta password lagi
    try { await KN.post({ action: "buka", keys, token }); }
    catch (e) {
      if (/Sesi/i.test(e.message)) { window.kunciPengaturanSekarang?.(); window.switchPage?.("kelas"); }
      else alert("Gagal membuka: " + e.message);
    }
  }
  /* Tombol Password: buat / ganti password Pengaturan */
  async function kelolaSandi() {
    const SS = window.SandiServer;
    if (!SS) return;
    try {
      const st = await SS.status();
      const r = await SS.modal({ jenis: "pengaturan", mode: st.pengaturan ? "ganti" : "buat" });
      if (!r) return;
      SS.perbaruiPengaturan(r);
      alert("Password Pengaturan berhasil disimpan di server.");
    } catch (err) { alert(err.message); }
  }
  async function kunciMapel(mapel) {
    if (!confirm(`Kunci nilai SAS dan analisis untuk ${mapel.length > 1 ? "SEMUA mapel" : mapel[0]} di ${kelasPilih()}?`)) return;
    try { await KN.post({ action: "kunci", keys: mapel.flatMap(m => KN.JENIS.map(j => awalan(m) + j)) }); }
    catch (e) { alert("Gagal mengunci: " + e.message); }
  }
  const terkunci = m => KN.awalan(awalan(m)).length > 0 && !alert("Mapel ini terkunci. Buka kuncinya dulu.");

  /* Terapkan ke periode aktif; bila Ganjil, Genap tahun yang sama ikut */
  function periodeTerkait() {
    const t = getTingkatan(), tp = getTP(), s = getSemester();
    const keys = [getPeriodeKey(t, tp, s)];
    const g = getPeriodeKey(t, tp, "GENAP");
    if (s === "GANJIL" && appDB.periodes[g]?.kelasConfig?.[kelasPilih()]) keys.push(g);
    return keys;
  }
  function simpan(daftar) {
    periode();
    periodeTerkait().forEach(k => appDB.periodes[k].kelasConfig[kelasPilih()].subjects = [...daftar]);
    saveAppDB(true);
    render();
    notifyInputNilaiFrame(getActiveKelasValue(), "");
    notifyAnalisisFrame();
    if (typeof notifyBerandaFrame === "function") notifyBerandaFrame();
  }

  /* Ganti nama: server dulu (nilai SAS + analisis ikut pindah), baru data di perangkat */
  async function gantiNama(pasangan, diam) {
    const kelas = kelasPilih(), periodeKeys = periodeTerkait();
    try {
      const res = await fetch(APPS_SCRIPT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "ubah_mapel", periodeKeys, kelas, pasangan }) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error);
    } catch (e) {
      if (!diam) alert("Nama mapel belum diubah: " + e.message + "\nPastikan online dan Apps Script sudah di-deploy ulang.");
      return false;
    }
    const peta = new Map(pasangan);
    periodeKeys.forEach(pk => {
      Object.values(appDB.periodes[pk]?.nilai?.[kelas] || {}).forEach(n => peta.forEach((baru, lama) => {
        if (lama in n) { n[baru] = n[lama]; delete n[lama]; }
      }));
    });
    Object.keys(appDB.analisis || {}).forEach(key => {
      const p = key.split("__");
      if (periodeKeys.includes(p.slice(0, 3).join("__")) && p[3] === kelas && peta.has(p[4])) {
        p[4] = peta.get(p[4]);
        appDB.analisis[p.join("__")] = appDB.analisis[key];
        delete appDB.analisis[key];
      }
    });
    return true;
  }

  const adaNama = (nama, kecuali) => daftarMapel().some((m, i) => i !== kecuali && rapi(m) === nama);

  window.tambahMapel = function () {
    const nama = rapi($("pmBaru").value);
    if (!nama || !kelasPilih()) return;
    if (nama.includes("__") || adaNama(nama)) return alert("Nama mapel sudah ada atau tidak boleh dipakai.");
    $("pmBaru").value = "";
    simpan([...daftarMapel(), nama]);
  };
  window.editMapel = async function (i) {
    if (terkunci(daftarMapel()[i])) return;
    const list = [...daftarMapel()], nama = rapi(prompt("Ubah nama mapel:", list[i]));
    if (!nama || nama === list[i]) return;
    if (nama.includes("__") || adaNama(nama, i)) return alert("Nama mapel sudah ada atau tidak boleh dipakai.");
    if (!(await gantiNama([[list[i], nama]]))) return;
    list[i] = nama;
    simpan(list);
  };
  window.hapusMapel = function (i) {
    const list = [...daftarMapel()];
    if (terkunci(list[i])) return;
    if (list.length < 2) return alert("Minimal harus ada satu mapel.");
    if (!confirm(`Hapus "${list[i]}" dari daftar ${kelasPilih()}?\nNilai lamanya tetap tersimpan dan muncul lagi bila mapel ditambahkan dengan nama yang sama persis.`)) return;
    list.splice(i, 1);
    simpan(list);
  };
  /* ---- Pencocokan nama mapel: nama di database (nilai/analisis/daftar lama) dipetakan ke nama Excel ---- */
  const kanon = t => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const ALIAS = { FIKIH: "FIQIH", GEO: "GEOGRAFI", PRKARYA: "PRAKARYA", IPATERPADU: "IPA", IPSTERPADU: "IPS", MTK: "MATEMATIKA", BAHASAINDO: "BAHASAINDONESIA", SENIBUDAYA: "SBK" };
  function petakan(nama, target, isMA) {
    let k = kanon(nama).replace(/BHS/g, "BAHASA");
    k = ALIAS[k] || k;
    if (isMA && k === "MATEMATIKA") k = "MATEMATIKAWAJIB";
    if (isMA && k === "SBK") k = "SENIBUDAYA";
    return target.find(t => kanon(t) === k) || null;
  }
  function namaDiDatabase(kelas, lama) {
    const set = new Set(lama), kunci = periodeTerkait();
    kunci.forEach(pk => Object.values(appDB.periodes[pk]?.nilai?.[kelas] || {}).forEach(n => Object.keys(n || {}).forEach(m => set.add(m))));
    Object.keys(appDB.analisis || {}).forEach(key => {
      const p = key.split("__");
      if (p[3] === kelas && kunci.includes(p.slice(0, 3).join("__")) && p[4]) set.add(p[4]);
    });
    return [...set];
  }
  function hitungPasangan(kelas, lama, target) {
    const isMA = getTingkatan() === "MA", ada = namaDiDatabase(kelas, lama), terpakai = new Set(ada.filter(n => target.includes(n))), hasil = [];
    ada.forEach(n => {
      if (target.includes(n)) return;
      const t = petakan(n, target, isMA);
      if (t && !terpakai.has(t)) { terpakai.add(t); hasil.push([n, t]); }
    });
    return hasil;
  }
  const samaPersis = (a, b) => a.length === b.length && a.every((m, i) => m === b[i]);
  const FLAG = "selaras_mapel_excel_v1";
  const bacaFlag = () => { try { return JSON.parse(localStorage.getItem(FLAG) || "{}"); } catch (_) { return {}; } };

  window.muatMapelExcel = async function () {
    const kelas = kelasPilih(), target = cariExcel(kelas);
    if (!target) return alert("Kelas ini tidak ada di daftar Excel.");
    if (daftarMapel().some(terkunci)) return;
    const lama = daftarMapel(), pasangan = hitungPasangan(kelas, lama, target);
    const hilang = lama.filter(m => !target.includes(m) && !pasangan.some(p => p[0] === m));
    if (!confirm(`Ganti daftar mapel ${kelas} menjadi ${target.length} mapel sesuai Excel?` +
      (pasangan.length ? "\n\nGanti nama (nilai ikut pindah):\n" + pasangan.map(p => p.join(" → ")).join("\n") : "") +
      (hilang.length ? "\n\nDisembunyikan (nilai tetap disimpan):\n" + hilang.join(", ") : ""))) return;
    if (pasangan.length && !(await gantiNama(pasangan))) return;
    simpan(target);
  };

  /* Samakan semua kelas sekaligus (kelas yang punya kunci dilewati) */
  window.samakanSemuaKelas = async function () {
    const sel = $("pmKelas"), awal = sel.value, rencana = [];
    render();
    (periode().kelasOrder || []).forEach(kelas => {
      const target = cariExcel(kelas);
      if (!target) return;
      sel.value = kelas;
      const lama = [...daftarMapel()];
      if (KN.awalan(`${getPeriodeKey()}__${kelas}__`).length) return rencana.push({ kelas, lewati: "terkunci" });
      if (!samaPersis(lama, target)) rencana.push({ kelas, target, lama, pasangan: hitungPasangan(kelas, lama, target) });
    });
    const kerja = rencana.filter(r => r.target);
    if (!kerja.length) { sel.value = awal; render(); return alert("Semua kelas sudah sama dengan daftar Excel" + (rencana.length ? " (kecuali yang terkunci: " + rencana.map(r => r.kelas).join(", ") + ")" : "") + "."); }
    if (!confirm("Samakan mapel dengan Excel untuk:\n" + kerja.map(r => `${r.kelas}: ${r.lama.length} → ${r.target.length} mapel` + (r.pasangan.length ? ` (ganti nama: ${r.pasangan.length})` : "")).join("\n") +
      (rencana.length > kerja.length ? "\n\nDilewati (terkunci): " + rencana.filter(r => r.lewati).map(r => r.kelas).join(", ") : "") +
      "\n\nNilai pada mapel yang namanya berganti ikut dipindah. Mapel yang tidak ada di Excel hanya disembunyikan (nilainya tetap tersimpan).")) { sel.value = awal; render(); return; }
    const flag = bacaFlag();
    for (const r of kerja) {
      sel.value = r.kelas;
      if (r.pasangan.length && !(await gantiNama(r.pasangan))) break;
      simpan(r.target);
      flag[`${getPeriodeKey()}__${r.kelas}`] = 1;
    }
    localStorage.setItem(FLAG, JSON.stringify(flag));
    sel.value = awal;
    render();
    alert("Selesai. Mapel kelas sudah disamakan dengan Excel.");
  };

  /* Otomatis: sekali per kelas per periode (setelah data Sheet ditarik), daftar mapel disamakan dengan Excel.
     Setelah itu perubahan manual di Pengaturan tidak ditimpa lagi. */
  let sibuk = false;
  async function selaraskanOtomatis() {
    if (sibuk) return;
    const rt = window.RealtimeSync;
    if (typeof APPS_SCRIPT_URL !== "undefined" && APPS_SCRIPT_URL && rt && rt.versi() === null) return;   // tunggu sinkron pertama selesai
    sibuk = true;
    try {
      const sel = $("pmKelas"); if (!sel) return;
      render();
      const flag = bacaFlag(), awal = sel.value;
      let ubah = false;
      for (const kelas of [...(periode().kelasOrder || [])]) {
        const fk = `${getPeriodeKey()}__${kelas}`, target = cariExcel(kelas);
        if (flag[fk] || !target || KN.awalan(`${getPeriodeKey()}__${kelas}__`).length) continue;
        sel.value = kelas;
        const lama = [...daftarMapel()];
        if (!samaPersis(lama, target)) {
          const pasangan = hitungPasangan(kelas, lama, target);
          if (pasangan.length && !(await gantiNama(pasangan, true))) continue;
          simpan(target);
        }
        flag[fk] = 1; ubah = true;
      }
      if (ubah) localStorage.setItem(FLAG, JSON.stringify(flag));
      sel.value = awal;
      render();
    } catch (_) {} finally { sibuk = false; }
  }
  const segarAsli = window.refreshAllViews;
  if (typeof segarAsli === "function") window.refreshAllViews = function () { const h = segarAsli.apply(this, arguments); setTimeout(selaraskanOtomatis, 500); return h; };
  setTimeout(selaraskanOtomatis, 5000);

  /* ---- Pilih mapel dari daftar yang sudah ada (Excel + semua kelas di database) ---- */
  function katalogMapel() {
    const peta = new Map();
    const tambah = n => {
      const r = rapi(n); if (!r || r.includes("__")) return;
      let k = kanon(r).replace(/BHS/g, "BAHASA"); k = ALIAS[k] || k;
      if (!peta.has(k)) peta.set(k, r);
    };
    Object.values(EXCEL).forEach(l => l.forEach(tambah));
    Object.values(appDB.periodes || {}).forEach(p => Object.values(p.kelasConfig || {}).forEach(c => (c.subjects || []).forEach(tambah)));
    return [...peta.values()].sort((a, b) => a.localeCompare(b, "id"));
  }
  window.pilihMapelDariDaftar = function () {
    const kelas = kelasPilih();
    if (!kelas) return alert("Pilih kelas dulu.");
    const sudah = new Set(daftarMapel().map(m => kanon(m)));
    const semua = katalogMapel().filter(m => !sudah.has(kanon(m)));
    const lain = (periode().kelasOrder || []).filter(k => k !== kelas);
    const el = document.createElement("div");
    el.className = "pm-modal";
    el.innerHTML = `<div class="pm-kotak" role="dialog" aria-modal="true"><header>Pilih Mapel untuk ${kelas}</header><div class="pm-badan">
      <input type="search" placeholder="Cari mapel..." id="pmCari" autocomplete="off" />
      ${lain.length ? '<div class="pm-baris"><select id="pmSalin"><option value="">Salin mapel dari kelas...</option>' + lain.map(k => `<option>${k}</option>`).join("") + '</select><button type="button" id="pmSalinOk">Centang</button></div>' : ""}
      <div class="pm-pilihan" id="pmIsiPilih"></div></div>
      <footer><button type="button" id="pmBatalPilih">Batal</button><button type="button" class="pm-ok" id="pmOkPilih">Tambahkan</button></footer></div>`;
    document.body.appendChild(el);
    const isi = el.querySelector("#pmIsiPilih"), cari = el.querySelector("#pmCari"), ok = el.querySelector("#pmOkPilih");
    const dipilih = new Set();
    const hitung = () => { ok.textContent = dipilih.size ? `Tambahkan (${dipilih.size})` : "Tambahkan"; };
    const gambar = () => {
      const q = kanon(cari.value);
      isi.innerHTML = "";
      const tampil = semua.filter(m => !q || kanon(m).includes(q));
      if (!tampil.length) isi.innerHTML = '<div class="pm-kosong">Tidak ada mapel yang cocok. Ketik nama baru lewat kolom "Mapel Baru".</div>';
      tampil.forEach(m => {
        const l = document.createElement("label"), c = document.createElement("input");
        c.type = "checkbox"; c.checked = dipilih.has(m);
        c.onchange = () => { c.checked ? dipilih.add(m) : dipilih.delete(m); hitung(); };
        l.append(c, document.createTextNode(m));
        isi.appendChild(l);
      });
    };
    const tutup = () => { el.remove(); document.removeEventListener("keydown", esc, true); };
    const esc = e => { if (e.key === "Escape") tutup(); };
    document.addEventListener("keydown", esc, true);
    cari.oninput = gambar;
    el.querySelector("#pmSalinOk")?.addEventListener("click", () => {
      const asal = el.querySelector("#pmSalin").value; if (!asal) return;
      getKelasConfig(asal, periode()).subjects.forEach(m => { const t = semua.find(x => kanon(x) === kanon(m)); if (t) dipilih.add(t); });
      gambar(); hitung();
    });
    el.querySelector("#pmBatalPilih").onclick = tutup;
    el.addEventListener("mousedown", e => { if (e.target === el) tutup(); });
    ok.onclick = () => {
      if (!dipilih.size) return tutup();
      const urut = semua.filter(m => dipilih.has(m));
      tutup();
      simpan([...daftarMapel(), ...urut]);
    };
    gambar(); hitung();
  };

  /* Ubah nama mapel berhuruf campur (Biologi, Fisika...) menjadi KAPITAL; nilai ikut pindah */
  window.rapikanHurufMapel = async function () {
    const lama = [...daftarMapel()];
    if (lama.some(m => KN.awalan(awalan(m)).length)) return alert("Ada mapel terkunci. Buka kuncinya dulu.");
    const pasangan = lama.filter(m => rapi(m) !== m && !lama.includes(rapi(m))).map(m => [m, rapi(m)]);
    if (!pasangan.length) return alert("Semua nama mapel di kelas ini sudah KAPITAL.");
    if (!confirm("Ubah ke huruf KAPITAL (nilai ikut pindah):\n" + pasangan.map(p => p.join(" → ")).join("\n"))) return;
    if (!(await gantiNama(pasangan))) return;
    simpan(lama.map(m => { const p = pasangan.find(x => x[0] === m); return p ? p[1] : m; }));
  };
  window.simpanUrutanMapel = function (nama, tujuan) {
    const list = [...daftarMapel()];
    if (pindahkanItem(list, nama, tujuan)) simpan(list);
  };
  window.daftarMapelPengaturan = daftarMapel;

  $("pmKelas").addEventListener("change", render);
  $("pmKunciSemua").onclick = () => daftarMapel().length && kunciMapel([...daftarMapel()]);
  $("pmBukaSemua").onclick = () => { const k = KN.awalan(`${getPeriodeKey()}__${kelasPilih()}__`); if (k.length) buka(k); };
  addEventListener("kunci-berubah", render);
  /* Kelas yang punya kunci tidak boleh diubah atau dihapus */
  ["editKelasPeriode", "hapusKelasPeriode"].forEach(n => {
    const f = window[n];
    window[n] = function (i) {
      if (KN.awalan(`${getPeriodeKey()}__${periode().kelasOrder[i]}__`).length) return alert("Kelas ini punya nilai terkunci. Buka kuncinya dulu.");
      return f.apply(this, arguments);
    };
  });
  $("pmTambah").onclick = () => window.tambahMapel();
  $("pmPilih").onclick = () => window.pilihMapelDariDaftar();
  $("pmRapi").onclick = () => window.rapikanHurufMapel();
  $("pmExcel").onclick = () => window.muatMapelExcel();
  $("pmExcelSemua").onclick = () => window.samakanSemuaKelas();
  $("pmBaru").addEventListener("keydown", e => { if (e.key === "Enter") window.tambahMapel(); });

  const asli = window.renderKelasManager;
  window.renderKelasManager = function () { asli.apply(this, arguments); render(); };

  /* Tampilkan menu dan ganti namanya setelah ikon & warna menu terpasang */
  $("tabKelas")?.classList.remove("hidden");
  addEventListener("load", () => setTimeout(() => {
    const t = $("tabKelas"), teks = t?.querySelector(".ms-menu-text") || t;
    if (!t) return;
    teks.textContent = "Pengaturan";
    t.title = "Pengaturan";
  }));

  /* =====================================================================
     NAIKKAN KELAS — menyalin siswa dari periode sebelumnya ke kelas yang lebih tinggi.
     Aman: data periode asal TIDAK diubah; siswa hanya ditambahkan (tanpa duplikat);
     menjalankan dua kali tidak menggandakan apa pun.
     ===================================================================== */
  const cssNaik = document.createElement("style");
  cssNaik.textContent = `
  .pm-menu{grid-template-columns:repeat(2,minmax(0,1fr)) auto auto auto}
  @media(max-width:700px){.pm-menu{grid-template-columns:1fr}}
  .pm-naik{border:0;border-radius:20px;padding:0 18px;min-height:70px;background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;box-shadow:0 16px 28px -18px rgba(15,23,42,.6)}
  @media(max-width:700px){.pm-naik{min-height:48px}}
  .nk-modal .pm-kotak header{background:linear-gradient(120deg,#0ea5e9,#2563eb)}
  .nk-modal .pm-kotak .pm-ok{background:linear-gradient(120deg,#0ea5e9,#2563eb);border-color:#2563eb}
  .nk-modal .pm-kotak footer .pm-ok:disabled{opacity:.5;cursor:not-allowed}
  .nk-info{font-size:12.5px;line-height:1.5;color:#334155;background:#f1f5f9;border-radius:12px;padding:10px 12px}
  .nk-info b{color:#0f172a}
  .nk-peringatan{color:#b45309;background:#fef3c7}
  .nk-lab{font-size:12px;font-weight:800;color:#2563eb;margin-bottom:-4px}
  .nk-daftar{overflow-y:auto;overscroll-behavior:contain;display:grid;gap:8px;align-content:start;min-height:60px;flex:1}
  .nk-baris{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #bfdbfe;border-radius:12px;background:#eff6ff;flex-wrap:wrap}
  .nk-baris input[type=checkbox]{width:20px;height:20px;accent-color:#2563eb;flex-shrink:0}
  .nk-asal{display:flex;flex-direction:column;min-width:90px;flex:1 1 90px;font-weight:800;font-size:13.5px;color:#0f172a;overflow-wrap:anywhere}
  .nk-asal small{font-weight:600;font-size:11px;color:#64748b}
  .nk-panah{color:#2563eb;font-weight:900;flex-shrink:0}
  .nk-baris .nk-tujuan{flex:1 1 120px;min-width:0;width:auto;padding:9px 10px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:14px;font-weight:700;text-transform:uppercase}
  .nk-kosong{padding:16px;text-align:center;color:#64748b;font-size:13px}`;
  document.head.appendChild(cssNaik);

  const NAIK_ROMAWI = { VII: "VIII", VIII: "IX", IX: "", X: "XI", XI: "XII", XII: "" };
  /* Contoh: X.MA -> XI.MA, XI.1.MA -> XII.1.MA, VII.2 -> VIII.2. XII / IX = lulus (tidak dinaikkan). */
  function saranTujuan(nama) {
    const asli = String(nama || "").trim().toUpperCase();
    const m = asli.match(/^(VIII|VII|IX|XII|XI|X)(?=$|[\s.\-_])(.*)$/);
    if (!m) return { target: asli, aktif: false, catatan: "nama tidak dikenali" };
    const n = NAIK_ROMAWI[m[1]];
    return n ? { target: n + m[2], aktif: true, catatan: "" } : { target: "", aktif: false, catatan: "lulus / tidak dinaikkan" };
  }
  const mulaiTP = tp => { const n = parseInt(String(tp || "").split("/")[0], 10); return isNaN(n) ? 0 : n; };
  const jumlahSiswa = p => Object.values((p && p.kelasConfig) || {}).reduce((a, c) => a + ((c && c.students) || []).length, 0);

  async function kumpulkanSumber(info) {
    const tingkatan = getTingkatan(), mulai = mulaiTP(getTP()), kunciSkr = getPeriodeKey();
    const hasil = {};
    const tambah = (k, p) => {
      if (!p || k === kunciSkr || p.tingkatan !== tingkatan || mulaiTP(p.tp) >= mulai) return;
      if (jumlahSiswa(p) > 0) hasil[k] = p;
    };
    Object.entries(appDB.periodes || {}).forEach(([k, p]) => tambah(k, p));
    if (typeof APPS_SCRIPT_URL !== "undefined" && APPS_SCRIPT_URL) {
      let gagal = false;
      for (const mu of [mulai - 1, mulai - 2]) {
        try {
          const tpCari = `${mu}/${mu + 1}`;
          const r = await (await fetch(`${APPS_SCRIPT_URL}?action=sync_all&tp=${encodeURIComponent(tpCari)}&_t=${Date.now()}`, { cache: "no-store" })).json();
          if (r && r.ok && r.data && r.data.periodes) Object.entries(r.data.periodes).forEach(([k, p]) => tambah(k, p));
          else gagal = true;
        } catch (_) { gagal = true; }
      }
      if (gagal && !Object.keys(hasil).length) info.gagal = true;
    }
    return Object.entries(hasil)
      .map(([k, p]) => ({ key: k, p, label: `${p.tp} — ${p.semester} (${Object.keys(p.kelasConfig || {}).length} kelas, ${jumlahSiswa(p)} siswa)` }))
      .sort((a, b) => mulaiTP(b.p.tp) - mulaiTP(a.p.tp) || (a.p.semester === "GENAP" ? -1 : 1));
  }

  window.naikkanKelas = async function () {
    if (!(window.SandiServer && window.SandiServer.token())) {
      alert("Sesi Pengaturan habis. Masukkan password lagi.");
      window.kunciPengaturanSekarang?.();
      return window.switchPage?.("kelas");
    }
    if (document.querySelector(".nk-modal")) return;
    const tingkatan = getTingkatan(), tp = getTP(), sem = getSemester();
    const latar = document.createElement("div");
    latar.className = "pm-modal nk-modal";
    latar.innerHTML = '<div class="pm-kotak" role="dialog" aria-modal="true"><header>Naikkan Kelas</header><div class="pm-badan">' +
      '<div class="nk-info"></div><div class="nk-lab">Ambil siswa dari periode</div><select class="nk-sumber"></select><div class="nk-daftar"></div></div>' +
      '<footer><button type="button" class="nk-batal">Batal</button><button type="button" class="pm-ok nk-ok" disabled>Naikkan</button></footer></div>';
    document.body.appendChild(latar);
    const q = x => latar.querySelector(x), info = q(".nk-info"), pilih = q(".nk-sumber"), daftar = q(".nk-daftar"), ok = q(".nk-ok");
    const esc = e => { if (e.key === "Escape") tutup(); };
    const tutup = () => { document.removeEventListener("keydown", esc, true); latar.remove(); };
    document.addEventListener("keydown", esc, true);
    q(".nk-batal").onclick = tutup;
    const infoTujuan = () => {
      info.innerHTML = `Tujuan: <b>${tingkatan} • ${tp} — ${sem}</b><br>Siswa hanya <b>disalin</b>; data periode asal tidak berubah. Kelas tujuan yang belum ada dibuat otomatis. Kelas lulus (XII/IX) tidak dicentang.` +
        (sem === "GENAP" ? '<br><b>Perhatian:</b> Anda sedang di semester GENAP. Kenaikan kelas biasanya dilakukan di semester GANJIL tahun ajaran baru.' : "");
      info.classList.toggle("nk-peringatan", sem === "GENAP");
    };
    info.textContent = "Memuat data periode sebelumnya…";
    const status = {};
    const sumber = await kumpulkanSumber(status);
    if (!document.body.contains(latar)) return;
    infoTujuan();
    if (!sumber.length) {
      pilih.style.display = "none";
      daftar.innerHTML = '<div class="nk-kosong">' + (status.gagal ? "Tidak bisa mengambil data periode sebelumnya. Periksa internet lalu coba lagi." : "Belum ada periode sebelumnya yang memiliki siswa untuk " + tingkatan + ".") + "</div>";
      return;
    }
    sumber.forEach((s, i) => { const o = document.createElement("option"); o.value = i; o.textContent = s.label; pilih.appendChild(o); });
    const gambar = () => {
      const src = sumber[Number(pilih.value)].p;
      daftar.textContent = "";
      const kelasAsal = (src.kelasOrder && src.kelasOrder.length ? src.kelasOrder : Object.keys(src.kelasConfig || {})).filter(k => src.kelasConfig && src.kelasConfig[k]);
      kelasAsal.forEach(k => {
        const n = ((src.kelasConfig[k].students) || []).length, s = saranTujuan(k);
        const baris = document.createElement("div");
        baris.className = "nk-baris"; baris.dataset.asal = k;
        const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = s.aktif && n > 0; cb.disabled = n === 0;
        const asal = document.createElement("span"); asal.className = "nk-asal";
        const nm = document.createElement("span"); nm.textContent = k;
        const kc = document.createElement("small"); kc.textContent = n + " siswa" + (s.catatan ? " • " + s.catatan : "");
        asal.append(nm, kc);
        const pn = document.createElement("span"); pn.className = "nk-panah"; pn.textContent = "→";
        const tj = document.createElement("input"); tj.type = "text"; tj.className = "nk-tujuan"; tj.value = s.target; tj.placeholder = "Kelas tujuan"; tj.setAttribute("autocapitalize", "characters");
        baris.append(cb, asal, pn, tj);
        daftar.appendChild(baris);
      });
      ok.disabled = !kelasAsal.length;
    };
    pilih.onchange = gambar;
    gambar();
    ok.onclick = () => {
      const src = sumber[Number(pilih.value)].p;
      const rencana = [];
      for (const b of daftar.querySelectorAll(".nk-baris")) {
        if (!b.querySelector("input[type=checkbox]").checked) continue;
        const target = b.querySelector(".nk-tujuan").value.trim().toUpperCase().replace(/\s+/g, " ");
        if (!target) { alert("Nama kelas tujuan untuk " + b.dataset.asal + " belum diisi."); return; }
        rencana.push({ asal: b.dataset.asal, target });
      }
      if (!rencana.length) { alert("Belum ada kelas yang dicentang."); return; }
      const pData = ensurePeriodeData(tingkatan, tp, sem);
      const ringkas = rencana.map(r => {
        const ada = (pData.kelasOrder || []).includes(r.target);
        const sudah = new Set(((ada && pData.kelasConfig[r.target].students) || []).map(x => String(x).trim().toLowerCase()));
        const baru = ((src.kelasConfig[r.asal].students) || []).filter(x => String(x).trim() && !sudah.has(String(x).trim().toLowerCase())).length;
        return `${r.asal} → ${r.target}${ada ? "" : " (kelas baru)"}: +${baru} siswa`;
      });
      if (!confirm(`Naikkan kelas ke ${tingkatan} ${tp} — ${sem}?\n\n${ringkas.join("\n")}\n\nData periode asal tidak berubah. Lanjutkan?`)) return;
      let kelasBaru = 0, siswaBaru = 0;
      rencana.forEach(r => {
        const cfgAsal = src.kelasConfig[r.asal] || {};
        if (!pData.kelasOrder.includes(r.target)) {
          pData.kelasOrder.push(r.target);
          pData.kelasConfig[r.target] = { kkm: Number(cfgAsal.kkm ?? 70), subjects: mapelBawaan(tingkatan, r.target), students: [] };
          pData.nilai[r.target] = {};
          pData.ttdPerKelas[r.target] = { tanggalBulan: "", waliKelas: "", kepalaMadrasah: ((src.ttdPerKelas || {})[r.asal] || {}).kepalaMadrasah || "" };
          kelasBaru++;
        }
        const cfg = getKelasConfig(r.target, pData);
        const ada = new Set(cfg.students.map(x => String(x).trim().toLowerCase()));
        (cfgAsal.students || []).forEach(nama => {
          const bersih = String(nama || "").trim(), kecil = bersih.toLowerCase();
          if (!bersih || ada.has(kecil)) return;
          cfg.students.push(bersih); ada.add(kecil); siswaBaru++;
        });
      });
      if (sem === "GANJIL") syncGanjilToGenapSameTP(tingkatan, tp, { syncKkm: true });
      saveAppDB(true);
      try { renderKelasManager(); populateKelasSelects(); } catch (_) {}
      try { refreshAllViews(); } catch (_) {}
      tutup();
      alert(`Selesai. ${kelasBaru} kelas baru dibuat dan ${siswaBaru} siswa ditambahkan ke ${tp} — ${sem}.\n\nPeriksa hasilnya di "Atur Kelas & Siswa". Siswa baru (mis. kelas X) tinggal ditambahkan di sana.`);
    };
  };
})();

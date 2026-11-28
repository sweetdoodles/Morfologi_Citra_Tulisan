/*
 * presentasi.js – mode presentasi di dalam website (pengganti PPT).
 *
 * Tombol keyboard saat presentasi:
 *   → / Spasi / PageDown : slide berikutnya      ← / PageUp : sebelumnya
 *   Home / End           : slide pertama / terakhir
 *   F : layar penuh      N : catatan pembicara    Esc : tutup
 *
 * Isi slide ada di index.html (cari "PRESENTASI"). File ini hanya mengatur
 * navigasi dan mengisi bagian slide yang dinamis (data-isi="...").
 */
(function () {
  "use strict";

  var A = window.MorfoApp, DS = window.MorfoDataset, M = A.M;
  var $ = function (id) { return document.getElementById(id); };
  var f4 = A.f4;

  var LEBAR = 1280, TINGGI = 720;
  var pres = $("presentasi");
  if (!pres) return;
  var slides = Array.prototype.slice.call(pres.querySelectorAll(".slide"));
  var P = { indeks: 0, siap: false, contoh: { sumber: null, noise: "salt_pepper", ukuran: 3, bentuk: "persegi" } };

  /* ---------------------------------------------------------------- */
  /* Buka / tutup / navigasi                                           */
  /* ---------------------------------------------------------------- */

  function buka(i) {
    if (!P.siap) siapkan();
    pres.hidden = false;
    document.documentElement.classList.add("pres-terbuka");
    pergi(typeof i === "number" ? i : P.indeks);
    skalakan();
  }

  function tutup() {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    pres.hidden = true;
    document.documentElement.classList.remove("pres-terbuka");
    if (/^#presentasi/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  }

  function pergi(i) {
    P.indeks = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (s, j) {
      s.classList.toggle("aktif", j === P.indeks);
      s.classList.toggle("lewat", j < P.indeks);
      s.setAttribute("aria-hidden", j === P.indeks ? "false" : "true");
    });
    var s = slides[P.indeks];
    $("presNomor").textContent = (P.indeks + 1) + " / " + slides.length;
    if ($("presPembicara")) $("presPembicara").innerHTML = s.dataset.pembicara ? "<small>Pembicara</small>" + s.dataset.pembicara : "";
    $("presProgres").style.width = ((P.indeks + 1) / slides.length) * 100 + "%";
    var cat = s.querySelector(".catatan-pembicara");
    $("presCatatan").textContent = cat ? cat.textContent.trim() : "";
    history.replaceState(null, "", "#presentasi-" + (P.indeks + 1));
    isiDinamis(s);
  }

  function skalakan() {
    if (pres.hidden) return;
    var panggung = $("presPanggung").getBoundingClientRect();
    var sk = Math.min(panggung.width / LEBAR, panggung.height / TINGGI);
    var deck = $("presDeck");
    deck.style.transform = "translate(-50%, -50%) scale(" + sk + ")";
  }

  function layarPenuh() {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else if (pres.requestFullscreen) pres.requestFullscreen().catch(function () {});
  }

  function siapkan() {
    P.siap = true;
    isiAgenda();
    isiKernel();
    isiOperasi();
    isiSampul();
    isiDatasetTabel();
    isiDatasetGaleri();
    pres.addEventListener("click", function (e) {
      var t = e.target.closest("[data-pres]");
      if (t) {
        var a = t.dataset.pres;
        if (a === "sebelum") pergi(P.indeks - 1);
        else if (a === "berikut") pergi(P.indeks + 1);
        else if (a === "tutup") tutup();
        else if (a === "layar") layarPenuh();
        else if (a === "catatan") $("presCatatan").hidden = !$("presCatatan").hidden;
        return;
      }
      var b = e.target.closest("[data-aksi-pres]");
      if (b) {
        var tujuan = b.dataset.aksiPres === "lab" ? "eksperimen" : "dataset";
        tutup();
        setTimeout(function () { $(tujuan).scrollIntoView({ behavior: "smooth" }); }, 50);
      }
    });
    // Geser (swipe) di layar sentuh
    var awalX = null;
    $("presPanggung").addEventListener("touchstart", function (e) { awalX = e.touches[0].clientX; }, { passive: true });
    $("presPanggung").addEventListener("touchend", function (e) {
      if (awalX === null) return;
      var dx = e.changedTouches[0].clientX - awalX;
      if (Math.abs(dx) > 60) pergi(P.indeks + (dx < 0 ? 1 : -1));
      awalX = null;
    });
  }

  document.addEventListener("keydown", function (e) {
    if (pres.hidden) return;
    if (window.Lightbox && window.Lightbox.terbuka()) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    var k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " ") pergi(P.indeks + 1);
    else if (k === "ArrowLeft" || k === "PageUp") pergi(P.indeks - 1);
    else if (k === "Home") pergi(0);
    else if (k === "End") pergi(slides.length - 1);
    else if (k === "f" || k === "F") layarPenuh();
    else if (k === "n" || k === "N") $("presCatatan").hidden = !$("presCatatan").hidden;
    else if (k === "Escape") { if (!document.fullscreenElement) tutup(); }
    else return;
    e.preventDefault();
  });
  window.addEventListener("resize", skalakan);
  document.addEventListener("fullscreenchange", function () { setTimeout(skalakan, 50); });

  document.querySelectorAll("[data-buka-presentasi]").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.preventDefault();
      $("menu").classList.remove("buka");
      buka();
    });
  });

  function cekHash() {
    var m = /^#presentasi(?:-(\d+))?$/.exec(location.hash);
    if (m) buka(m[1] ? parseInt(m[1], 10) - 1 : 0);
  }
  window.addEventListener("hashchange", cekHash);
  cekHash();

  /* ---------------------------------------------------------------- */
  /* Isi slide statis yang dibuat dari kode                            */
  /* ---------------------------------------------------------------- */

  function isiAgenda() {
    var grup = [];
    slides.forEach(function (s, i) {
      var nama = s.dataset.pembicara || "-";
      var g = grup[grup.length - 1];
      if (!g || g.nama !== nama) grup.push(g = { nama: nama, item: [] });
      g.item.push({ no: i + 1, judul: s.dataset.judul || "Slide " + (i + 1) });
    });
    var html = "";
    grup.forEach(function (g, i) {
      html += '<div class="agenda-blok"><span class="agenda-no">' + (i + 1) + "</span><h3>" + g.nama + "</h3><ul>" +
        g.item.map(function (it) {
          return '<li><button type="button" data-ke="' + (it.no - 1) + '">' + it.no + ". " + it.judul + "</button></li>";
        }).join("") + "</ul></div>";
    });
    pres.querySelectorAll('[data-isi="agenda"]').forEach(function (el) {
      el.innerHTML = html;
      el.querySelectorAll("[data-ke]").forEach(function (b) {
        b.addEventListener("click", function () { pergi(parseInt(b.dataset.ke, 10)); });
      });
    });
  }

  function gridKernel(ukuran, bentuk) {
    var se = M.strukturElemen(ukuran, bentuk);
    var html = '<div class="grid-k besar" style="grid-template-columns:repeat(' + ukuran + ',1fr)">';
    for (var i = 0; i < se.matriks.length; i++) html += "<i" + (se.matriks[i] ? ' class="on"' : "") + "></i>";
    return html + "</div>";
  }

  function isiKernel() {
    var html = "";
    M.BENTUK.forEach(function (b) {
      M.UKURAN.forEach(function (u) {
        html += '<figure class="kernel-kartu">' + gridKernel(u, b) + "<figcaption>" +
          (b === "persegi" ? "Persegi" : "Elips") + " " + u + "×" + u + "</figcaption></figure>";
      });
    });
    var el = pres.querySelector('[data-isi="kernel"]');
    if (el) el.innerHTML = html; // slide ini mungkin sudah dihapus
  }

  function canvasDari(citra) { return A.citraKeCanvas(citra); }

  function kartuSlide(canvas, judul, meta, namaFile) {
    return A.kartuGambar(canvas, judul, meta, namaFile, /ground truth/i.test(judul));
  }

  async function isiOperasi() {
    await A.muatFont();
    var info = {
      erosion: ["Erosion", "A ⊖ B", "Menipiskan foreground; bintik kecil hilang, goresan ikut menipis.", "salt_pepper"],
      dilation: ["Dilation", "A ⊕ B", "Menebalkan foreground; lubang tertutup, huruf bisa menyatu.", "lubang_hitam"],
      opening: ["Opening", "(A ⊖ B) ⊕ B", "Erosion lalu dilation; menghapus objek putih kecil.", "bintik_putih"],
      closing: ["Closing", "(A ⊕ B) ⊖ B", "Dilation lalu erosion; menutup lubang dan celah kecil.", "goresan_terputus"]
    };
    var el = pres.querySelector('[data-isi="operasi"]');
    if (!el) return; // slide ini mungkin sudah dihapus
    el.innerHTML = "";
    var gt = A.teksKeBiner("Ab", 120, 72, 62);
    var prm = { p: 0.06, bintik: 50, rBintik: 1, lubang: 40, rLubang: 1, celah: 10, lebarCelah: 2, seed: 21 };
    var noisy = A.buatSemuaNoise(gt, prm);
    M.OPERASI.forEach(function (op) {
      var x = info[op];
      var n = noisy[x[3]];
      var hasil = M.terapkanMorfologi(n, op, 3, "persegi");
      var c = document.createElement("canvas");
      c.width = gt.w * 2 + 6; c.height = gt.h;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#9dbb83"; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(canvasDari(n), 0, 0);
      ctx.drawImage(canvasDari(hasil), gt.w + 6, 0);
      var kartu = document.createElement("div");
      kartu.className = "op-kartu";
      var gambar = kartuSlide(c, x[0] + " – noisy (kiri) → hasil (kanan)", A.NAMA_NOISE[x[3]] + ", persegi 3×3", "contoh_" + op + ".png");
      gambar.classList.add("tanpa-teks");
      kartu.appendChild(gambar);
      var t = document.createElement("div");
      t.innerHTML = "<h3>" + x[0] + "</h3><span class='rumus'>" + x[1] + "</span><p>" + x[2] + "</p>";
      kartu.appendChild(t);
      el.appendChild(kartu);
    });
  }

  async function isiSampul() {
    await A.muatFont();
    var gt = A.teksKeBiner("TWK", 150, 70, 60);
    var noisy = M.noiseBintikPutih(gt, 60, 1, 5);
    var bersih = M.terapkanMorfologi(noisy, "opening", 3, "persegi");
    pres.querySelectorAll('[data-isi="sampul"]').forEach(function (el) {
      el.innerHTML = "";
      var a = canvasDari(noisy), b = canvasDari(bersih);
      a.className = b.className = "sampul-canvas";
      var f1 = document.createElement("figure"); f1.appendChild(a);
      f1.insertAdjacentHTML("beforeend", "<figcaption>Noisy</figcaption>");
      var f2 = document.createElement("figure"); f2.appendChild(b);
      f2.insertAdjacentHTML("beforeend", "<figcaption>Opening 3×3</figcaption>");
      el.appendChild(f1); el.insertAdjacentHTML("beforeend", "<div class='panah'>↓</div>"); el.appendChild(f2);
    });
  }

  function isiDatasetTabel() {
    var n = {};
    DS.daftar.forEach(function (d) { n[d.kategori] = (n[d.kategori] || 0) + 1; });
    var html = '<table class="tabel-slide"><thead><tr><th>Kategori</th><th>Jumlah</th><th>Karakteristik</th></tr></thead><tbody>';
    DS.URUTAN_KATEGORI.forEach(function (k) {
      html += "<tr><td><span class='ds-badge ds-" + k + "'>" + DS.KATEGORI[k].label + "</span></td><td class='angka'>" + (n[k] || 0) +
        "</td><td>" + DS.KATEGORI[k].ciri + "</td></tr>";
    });
    html += "<tr class='dasar'><td>Total</td><td class='angka'>" + DS.daftar.length + "</td><td></td></tr></tbody></table>";
    var tabel = pres.querySelector('[data-isi="dataset-tabel"]');
    if (tabel) tabel.innerHTML = html; // slide ini mungkin sudah dihapus
    pres.querySelectorAll('[data-isi="jumlah-citra"]').forEach(function (e) { e.textContent = DS.daftar.length; });
    pres.querySelectorAll('[data-isi="jumlah-total"]').forEach(function (e) { e.textContent = DS.daftar.length * 64; });
  }

  function isiDatasetGaleri() {
    var el = pres.querySelector('[data-isi="dataset-galeri"]');
    if (!el) return; // slide ini mungkin sudah dihapus
    el.innerHTML = "";
    DS.daftar.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "galeri-slide-item";
      b.dataset.lb = "1";
      b._lb = { src: d.src, judul: d.no + ". " + DS.KATEGORI[d.kategori].label + (d.penulis !== "-" ? " – " + d.penulis : ""), meta: d.nama, namaFile: d.nama };
      var img = document.createElement("img");
      img.src = d.src; img.alt = d.nama;
      img.onerror = function () {
        b._lb = null; b.disabled = true; b.classList.add("kosong");
        b.innerHTML = "<span>Foto belum ada<br/><code>" + d.nama + "</code></span>";
      };
      b.appendChild(img);
      b.insertAdjacentHTML("beforeend", "<em class='ds-badge ds-" + d.kategori + "'>" + DS.KATEGORI[d.kategori].pendek + (d.penulis !== "-" ? " · " + d.penulis.replace("Penulis ", "P") : "") + "</em>");
      b.addEventListener("click", function () { window.Lightbox.bukaDariKartu(b, ".galeri-slide"); });
      el.appendChild(b);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Sumber citra contoh: foto dataset → citra di Lab → contoh sintetis */
  /* ---------------------------------------------------------------- */

  var cacheSintetis = null;
  async function dataSintetis() {
    var kunci = JSON.stringify(A.paramNoise()) + A.nilaiMaksLebar();
    if (cacheSintetis && cacheSintetis.kunci === kunci) return cacheSintetis.data;
    await A.muatFont();
    var c = document.createElement("canvas");
    c.width = 800; c.height = 260;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 800, 260);
    ctx.fillStyle = "#111";
    ctx.font = "800 120px Montserrat, Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("TWK 2026", 400, 135);
    var pre = A.siapkanCitra(c, A.nilaiMaksLebar(), null);
    var data = { item: { nama: "contoh_sintetis.png" }, gt: pre.gt, gray: pre.gray, asli: pre.asli, w: pre.w, h: pre.h,
      noisy: A.buatSemuaNoise(pre.gt, A.paramNoise()) };
    cacheSintetis = { kunci: kunci, data: data };
    return data;
  }

  /** sumber: indeks item dataset, "sintetis", atau null (otomatis pilih foto pertama yang tersedia). */
  async function ambilSumber(sumber) {
    if (sumber === "sintetis") return dataSintetis();
    if (typeof sumber === "number") {
      try { return await DS.ambilData(DS.daftar[sumber]); } catch (e) { return dataSintetis(); }
    }
    for (var i = 0; i < DS.daftar.length; i++) {
      if (DS.daftar[i].ada === false) continue;
      try { var d = await DS.ambilData(DS.daftar[i]); P.contoh.sumber = i; return d; } catch (e) { /* lanjut */ }
    }
    P.contoh.sumber = "sintetis";
    return dataSintetis();
  }

  function catatanSumber(data) {
    return data.item.nama === "contoh_sintetis.png"
      ? "Contoh sintetis (foto dataset belum tersedia atau website dibuka lewat file://)."
      : "Sumber: " + data.item.nama;
  }

  /* ---------------------------------------------------------------- */
  /* Slide dinamis                                                     */
  /* ---------------------------------------------------------------- */

  function isiDinamis(s) {
    var el;
    if ((el = s.querySelector('[data-isi="preprocessing"]'))) isiPreprocessing(el);
    if ((el = s.querySelector('[data-isi="noise"]'))) isiNoise(el);
    if ((el = s.querySelector('[data-isi="contoh"]'))) isiContoh(el);
    if ((el = s.querySelector('[data-isi="hasil"]'))) isiHasil(el);
    if ((el = s.querySelector('[data-isi="temuan"]'))) isiTemuan(el);
    if ((el = s.querySelector('[data-isi="kesimpulan"]'))) isiKesimpulan(el);
  }

  async function isiPreprocessing(el) {
    el.innerHTML = "<p class='memuat'>Menyiapkan contoh…</p>";
    var d = await ambilSumber(P.contoh.sumber);
    el.innerHTML = "";
    var salin = document.createElement("canvas");
    salin.width = d.asli.width; salin.height = d.asli.height;
    salin.getContext("2d").drawImage(d.asli, 0, 0);
    var g = document.createElement("canvas");
    g.width = d.w; g.height = d.h;
    var ctx = g.getContext("2d"), img = ctx.createImageData(d.w, d.h);
    for (var i = 0; i < d.w * d.h; i++) { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = d.gray[i]; img.data[i * 4 + 3] = 255; }
    ctx.putImageData(img, 0, 0);
    el.appendChild(kartuSlide(salin, "1. Citra asli", d.w + " × " + d.h + " px", "asli.png"));
    el.appendChild(kartuSlide(g, "2. Grayscale", "0–255", "grayscale.png"));
    el.appendChild(kartuSlide(canvasDari(d.gt), "3. Biner = ground truth", "tulisan putih, latar hitam", "ground_truth.png"));
    el.insertAdjacentHTML("beforeend", "<p class='catatan-kecil penuh'>" + catatanSumber(d) + "</p>");
  }

  async function isiNoise(el) {
    el.innerHTML = "<p class='memuat'>Menyiapkan contoh…</p>";
    var d = await ambilSumber(P.contoh.sumber);
    el.innerHTML = "";
    el.appendChild(kartuSlide(canvasDari(d.gt), "Ground truth", "acuan bersih", "ground_truth.png"));
    A.DAFTAR_NOISE.forEach(function (n) {
      var m = M.hitungMetrik(d.gt, d.noisy[n]);
      el.appendChild(kartuSlide(canvasDari(d.noisy[n]), A.NAMA_NOISE[n], "IoU " + f4(m.iou), "noisy_" + n + ".png"));
    });
  }

  function segmenHtml(nama, pilihan, nilai) {
    return '<div class="segmen" data-seg="' + nama + '">' + pilihan.map(function (p) {
      return '<button type="button" data-v="' + p[0] + '"' + (String(p[0]) === String(nilai) ? ' class="aktif"' : "") + ">" + p[1] + "</button>";
    }).join("") + "</div>";
  }

  async function isiContoh(el) {
    var C = P.contoh;
    if (!el.dataset.siap) {
      el.dataset.siap = "1";
      var opsi = DS.daftar.map(function (d, i) {
        return '<option value="' + i + '">' + d.no + ". " + DS.KATEGORI[d.kategori].pendek + (d.penulis !== "-" ? " – " + d.penulis : "") + " (" + d.nama + ")</option>";
      }).join("");
      el.innerHTML =
        '<div class="contoh-kontrol">' +
        '<label class="kontrol">Citra<select data-pilih="sumber">' + opsi + '<option value="sintetis">Contoh sintetis</option></select></label>' +
        segmenHtml("noise", A.DAFTAR_NOISE.map(function (n) { return [n, A.NAMA_NOISE[n]]; }), C.noise) +
        segmenHtml("ukuran", [[3, "3×3"], [5, "5×5"]], C.ukuran) +
        segmenHtml("bentuk", [["persegi", "Persegi"], ["elips", "Elips"]], C.bentuk) +
        "</div><div class='baris-gambar enam' data-wadah></div><p class='catatan-kecil' data-sumber></p>";
      el.querySelector('[data-pilih="sumber"]').addEventListener("change", function () {
        C.sumber = this.value === "sintetis" ? "sintetis" : parseInt(this.value, 10);
        gambarContoh(el);
      });
      el.querySelectorAll("[data-seg]").forEach(function (seg) {
        seg.querySelectorAll("button").forEach(function (b) {
          b.addEventListener("click", function () {
            var k = seg.dataset.seg;
            C[k] = k === "ukuran" ? parseInt(b.dataset.v, 10) : b.dataset.v;
            seg.querySelectorAll("button").forEach(function (x) { x.classList.toggle("aktif", x === b); });
            gambarContoh(el);
          });
        });
      });
    }
    await gambarContoh(el);
  }

  async function gambarContoh(el) {
    var C = P.contoh;
    var wadah = el.querySelector("[data-wadah]");
    wadah.innerHTML = "<p class='memuat'>Menghitung…</p>";
    var d = await ambilSumber(C.sumber);
    var sel = el.querySelector('[data-pilih="sumber"]');
    sel.value = C.sumber === null ? "sintetis" : String(C.sumber);
    var noisy = d.noisy[C.noise];
    var dasar = M.hitungMetrik(d.gt, noisy);
    wadah.innerHTML = "";
    wadah.appendChild(kartuSlide(canvasDari(d.gt), "Ground truth", "acuan", "ground_truth.png"));
    wadah.appendChild(kartuSlide(canvasDari(noisy), "Noisy: " + A.NAMA_NOISE[C.noise], "IoU " + f4(dasar.iou), "noisy_" + C.noise + ".png"));
    M.OPERASI.forEach(function (op) {
      var h = M.terapkanMorfologi(noisy, op, C.ukuran, C.bentuk);
      var m = M.hitungMetrik(d.gt, h);
      var s = m.iou - dasar.iou;
      wadah.appendChild(kartuSlide(canvasDari(h), op.charAt(0).toUpperCase() + op.slice(1),
        "IoU " + f4(m.iou) + ' <span class="' + (s > 0 ? "naik" : "turun-teks") + '">(' + (s >= 0 ? "+" : "") + f4(s) + ")</span>",
        "filter_" + C.noise + "_" + op + "_" + C.ukuran + "x" + C.ukuran + "_" + C.bentuk + ".png"));
    });
    el.querySelector("[data-sumber]").textContent = catatanSumber(d) + " · Kernel " + C.ukuran + "×" + C.ukuran + " " + C.bentuk + ". Klik gambar untuk memperbesar.";
  }

  function tombolProses(el) {
    el.innerHTML = '<div class="kosong-slide"><p>Hasil seluruh dataset belum dihitung.</p>' +
      '<button type="button" class="btn btn-hijau">Proses Seluruh Dataset Sekarang</button><p class="catatan-kecil">Proses berjalan di browser (bisa memakan waktu sekitar 1 menit untuk 10 foto).</p></div>';
    var b = el.querySelector("button");
    b.addEventListener("click", async function () {
      b.disabled = true;
      b.textContent = "Memproses…";
      var t = setInterval(function () {
        var x = $("dsProgresTeks");
        if (x) b.textContent = "Memproses… " + x.textContent;
      }, 300);
      await DS.jalankanBatch();
      clearInterval(t);
      isiDinamis(slides[P.indeks]);
    });
  }

  function isiHasil(el) {
    var R = DS.ringkasan();
    if (!R) { tombolProses(el); return; }
    var html = '<div class="batang-legenda"><span class="abu"></span> Rata-rata IoU citra noisy <span class="hijau"></span> Rata-rata IoU konfigurasi terbaik</div><div class="batang-daftar">';
    A.DAFTAR_NOISE.forEach(function (n) {
      var t = R.terbaik[n];
      html += '<div class="batang-baris"><div class="batang-label"><strong>' + A.NAMA_NOISE[n] + "</strong><span>" +
        t.op + " " + t.ukuran.replace("x", "×") + " " + t.bentuk + "</span></div><div class='batang-isi'>" +
        '<div class="batang abu" style="width:' + (t.iouNoisy * 100).toFixed(1) + '%"><b>' + f4(t.iouNoisy) + "</b></div>" +
        '<div class="batang hijau" style="width:' + (t.iou * 100).toFixed(1) + '%"><b>' + f4(t.iou) + "</b></div></div></div>";
    });
    html += "</div><p class='catatan-kecil'>Dihitung dari " + R.jumlahCitra + " citra. Tabel lengkap (peta panas semua konfigurasi, per citra, per kategori) ada di bagian Dataset website.</p>";
    el.innerHTML = html;
  }

  function isiTemuan(el) {
    var R = DS.ringkasan();
    if (!R) {
      el.innerHTML = "<li>Jalankan <strong>Proses Seluruh Dataset</strong> (slide sebelumnya) untuk mengisi temuan otomatis.</li>";
      return;
    }
    var li = [];
    A.DAFTAR_NOISE.forEach(function (n) {
      var t = R.terbaik[n], s = t.iou - t.iouNoisy;
      li.push("<strong>" + A.NAMA_NOISE[n] + ":</strong> terbaik " + t.op + " " + t.ukuran.replace("x", "×") + " " + t.bentuk +
        " (IoU " + f4(t.iouNoisy) + " → " + f4(t.iou) + ", " + (s >= 0 ? "+" : "") + f4(s) + ").");
    });
    li.push("Kernel 3×3 lebih baik pada <strong>" + R.menang3 + "</strong> perbandingan, 5×5 pada <strong>" + R.menang5 + "</strong>.");
    // kategori tersulit: rata-rata IoU terbaik terendah
    var tersulit = null;
    Object.keys(R.perKategori).forEach(function (k) {
      var x = R.perKategori[k], rata = 0;
      A.DAFTAR_NOISE.forEach(function (n) { rata += x[n]; });
      rata /= A.DAFTAR_NOISE.length;
      if (!tersulit || rata < tersulit.rata) tersulit = { k: k, rata: rata };
    });
    if (tersulit && Object.keys(R.perKategori).length > 1) {
      li.push("Kategori dengan IoU terbaik rata-rata terendah: <strong>" + DS.KATEGORI[tersulit.k].label + "</strong> (" + f4(tersulit.rata) + ").");
    }
    el.innerHTML = li.map(function (x) { return "<li>" + x + "</li>"; }).join("");
  }

  function isiKesimpulan(el) {
    var R = DS.ringkasan();
    var li = [
      "Operasi morfologi dapat diterapkan pada citra tulisan melalui alur grayscale → Otsu → citra biner, lalu erosion, dilation, opening, dan closing dengan kernel persegi/elips 3×3 dan 5×5."
    ];
    if (R) {
      var naik = [], tidak = [];
      A.DAFTAR_NOISE.forEach(function (n) {
        var t = R.terbaik[n];
        if (t.iou > t.iouNoisy) naik.push(A.NAMA_NOISE[n].toLowerCase() + " (" + t.op + " " + t.ukuran.replace("x", "×") + " " + t.bentuk + ")");
        else tidak.push(A.NAMA_NOISE[n].toLowerCase());
      });
      if (naik.length) li.push("Berdasarkan rata-rata " + R.jumlahCitra + " citra, filtering meningkatkan IoU pada noise " + naik.join("; ") + ".");
      if (tidak.length) li.push("Pada noise " + tidak.join(", ") + ", tidak ada konfigurasi yang melampaui IoU citra noisy.");
      li.push("Pemilihan operasi harus disesuaikan dengan jenis noise: konfigurasi yang cocok untuk satu noise dapat menurunkan IoU pada noise lain.");
    } else {
      li.push("<em>Jalankan Proses Seluruh Dataset untuk melengkapi kesimpulan dengan angka aktual.</em>");
    }
    li.push("Perbandingan sebelum–sesudah perlu dilengkapi pemeriksaan visual, karena huruf yang menipis atau menyatu tetap bisa memiliki IoU yang tampak baik.");
    el.innerHTML = li.map(function (x) { return "<li>" + x + "</li>"; }).join("");
  }

  // Jika dataset selesai diproses dari bagian website, perbarui slide yang sedang tampil
  DS.saatBatchSelesai(function () { if (!pres.hidden) isiDinamis(slides[P.indeks]); });

  window.MorfoPresentasi = { buka: buka, tutup: tutup, pergi: pergi };
})();

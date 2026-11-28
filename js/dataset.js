/*
 * dataset.js – galeri dataset kelompok + pemrosesan seluruh dataset sekaligus.
 * Daftar foto dibaca dari dataset/daftar-dataset.js (window.DAFTAR_DATASET).
 */
(function () {
  "use strict";

  var A = window.MorfoApp;
  var M = A.M;
  var $ = function (id) { return document.getElementById(id); };
  var f4 = A.f4;

  var KATEGORI = {
    cetak: { label: "Tulisan cetak", pendek: "Cetak", ciri: "Karakter relatif teratur dengan ketebalan goresan yang cenderung konsisten." },
    spidol: { label: "Tulisan tangan – spidol", pendek: "Spidol", ciri: "Ditulis oleh tiga orang berbeda dengan kondisi goresan normal." },
    pulpen: { label: "Tulisan tangan – pulpen", pendek: "Pulpen", ciri: "Ditulis oleh tiga orang berbeda dengan kondisi goresan normal." },
    terputus: { label: "Pulpen – goresan terputus", pendek: "Terputus", ciri: "Beberapa bagian goresan tidak tersambung sempurna karena tinta tidak keluar merata." }
  };
  var URUTAN_KATEGORI = ["cetak", "spidol", "pulpen", "terputus"];

  var daftar = (window.DAFTAR_DATASET || []).map(function (d, i) {
    var berkas = String(d.berkas || "");
    return {
      no: i + 1,
      berkas: berkas,
      src: /^(https?:|data:|\/)/.test(berkas) || berkas.indexOf("dataset/") === 0 ? berkas : "dataset/" + berkas,
      nama: berkas.replace(/^.*\//, ""),
      kategori: KATEGORI[d.kategori] ? d.kategori : "cetak",
      penulis: d.penulis || "-",
      keterangan: d.keterangan || "",
      inversi: typeof d.inversi === "boolean" ? d.inversi : null,
      hasilColab: (d.hasilColab || []).map(function (p) {
        return /^(https?:|data:|\/)/.test(p) || p.indexOf("dataset/") === 0 ? p : "dataset/" + p;
      }),
      ada: null // true jika foto berhasil dimuat, false jika tidak ditemukan
    };
  });

  var D = {
    filter: "semua",
    cacheGambar: {},   // src -> Promise<Image>
    cacheData: {},     // kunci -> { gt, noisy, w, h }
    batch: null,       // hasil pemrosesan seluruh dataset
    sedangBatch: false,
    pendengar: []      // fungsi yang dipanggil saat batch selesai (dipakai presentasi)
  };

  /* ---------------------------------------------------------------- */
  /* Memuat gambar & menyiapkan data                                   */
  /* ---------------------------------------------------------------- */

  function muatGambar(src) {
    if (!D.cacheGambar[src]) {
      D.cacheGambar[src] = new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error("Foto tidak ditemukan: " + src)); };
        img.src = src;
      });
    }
    return D.cacheGambar[src];
  }

  /** Ground truth + 4 citra noisy untuk satu item dataset (memakai parameter di Laboratorium). */
  async function ambilData(item) {
    var prm = A.paramNoise();
    var maks = A.nilaiMaksLebar();
    var kunci = [item.src, maks, item.inversi, JSON.stringify(prm)].join("|");
    if (D.cacheData[kunci]) return D.cacheData[kunci];
    var img = await muatGambar(item.src);
    var pre = A.siapkanCitra(img, maks, item.inversi);
    var data = { item: item, gt: pre.gt, gray: pre.gray, asli: pre.asli, w: pre.w, h: pre.h, noisy: A.buatSemuaNoise(pre.gt, prm), ambang: pre.pre.ambang };
    D.cacheData[kunci] = data;
    return data;
  }

  /* ---------------------------------------------------------------- */
  /* Tampilan galeri                                                   */
  /* ---------------------------------------------------------------- */

  function hitungPerKategori() {
    var n = {};
    URUTAN_KATEGORI.forEach(function (k) { n[k] = 0; });
    daftar.forEach(function (d) { n[d.kategori]++; });
    return n;
  }

  function tampilkanRingkasan() {
    var n = hitungPerKategori();
    var html = '<table class="mini-tabel"><thead><tr><th>No</th><th>Kategori citra</th><th>Jumlah</th><th>Karakteristik</th></tr></thead><tbody>';
    URUTAN_KATEGORI.forEach(function (k, i) {
      html += "<tr><td>" + (i + 1) + "</td><td><span class='ds-badge ds-" + k + "'>" + KATEGORI[k].label + "</span></td><td class='angka'>" +
        n[k] + "</td><td class='bungkus'>" + KATEGORI[k].ciri + "</td></tr>";
    });
    html += "<tr class='dasar'><td></td><td>Total</td><td class='angka'>" + daftar.length + "</td><td></td></tr></tbody></table>";
    $("dsRingkasan").innerHTML = html;

    var chip = '<button type="button" data-k="semua" class="aktif">Semua (' + daftar.length + ")</button>";
    URUTAN_KATEGORI.forEach(function (k) {
      if (n[k]) chip += '<button type="button" data-k="' + k + '">' + KATEGORI[k].pendek + " (" + n[k] + ")</button>";
    });
    $("dsFilter").innerHTML = chip;
    $("dsFilter").querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        D.filter = b.dataset.k;
        $("dsFilter").querySelectorAll("button").forEach(function (x) { x.classList.toggle("aktif", x === b); });
        tampilkanGaleri();
      });
    });
  }

  function tampilkanGaleri() {
    var g = $("dsGaleri");
    g.innerHTML = "";
    if (!daftar.length) {
      g.innerHTML = '<div class="info peringatan">Belum ada data. Isi file <code>dataset/daftar-dataset.js</code> (lihat README).</div>';
      return;
    }
    daftar.forEach(function (d) {
      if (D.filter !== "semua" && d.kategori !== D.filter) return;
      var kartu = document.createElement("article");
      kartu.className = "ds-kartu";

      var foto = document.createElement("button");
      foto.type = "button";
      foto.className = "ds-foto";
      foto.dataset.lb = "1";
      foto._lb = { src: d.src, judul: d.no + ". " + KATEGORI[d.kategori].label + (d.penulis !== "-" ? " – " + d.penulis : ""), meta: d.nama, namaFile: d.nama };
      foto.title = "Klik untuk memperbesar";
      var img = document.createElement("img");
      img.loading = "lazy";
      img.alt = KATEGORI[d.kategori].label + " " + d.penulis;
      img.src = d.src;
      img.onload = function () { d.ada = true; };
      img.onerror = function () {
        d.ada = false;
        foto._lb = null; // foto yang tidak ada tidak ikut dijelajahi di pop up
        foto.classList.add("kosong");
        foto.disabled = true;
        foto.innerHTML = '<span class="ds-kosong"><strong>Foto belum ada</strong>Simpan sebagai<br/><code>' + d.src + "</code></span>";
      };
      foto.appendChild(img);
      foto.addEventListener("click", function () {
        // jelajahi semua foto yang tersedia di galeri dengan panah kiri/kanan
        window.Lightbox.bukaDariKartu(foto, "#dsGaleri");
      });
      kartu.appendChild(foto);

      var isi = document.createElement("div");
      isi.className = "ds-isi";
      isi.innerHTML =
        '<span class="ds-badge ds-' + d.kategori + '">' + KATEGORI[d.kategori].pendek + "</span>" +
        "<h4>" + d.no + ". " + d.nama + "</h4>" +
        '<p class="ds-meta">' + (d.penulis !== "-" ? d.penulis + " · " : "") + d.keterangan + "</p>";
      var aksi = document.createElement("div");
      aksi.className = "ds-aksi";
      var uji = document.createElement("button");
      uji.type = "button";
      uji.className = "btn btn-hijau btn-kecil";
      uji.textContent = "Uji di Lab";
      uji.title = "Muat foto ini ke Laboratorium lalu jalankan noise + 64 konfigurasi";
      uji.addEventListener("click", function () { ujiDiLab(d, uji); });
      aksi.appendChild(uji);
      if (d.hasilColab.length) {
        var colab = document.createElement("button");
        colab.type = "button";
        colab.className = "btn btn-garis-hijau btn-kecil";
        colab.textContent = "Hasil Colab (" + d.hasilColab.length + ")";
        colab.addEventListener("click", function () {
          window.Lightbox.buka(d.hasilColab.map(function (p) {
            var nama = p.replace(/^.*\//, "");
            return { src: p, judul: d.nama + " – hasil Colab", meta: nama, namaFile: nama };
          }), 0);
        });
        aksi.appendChild(colab);
      }
      isi.appendChild(aksi);
      kartu.appendChild(isi);
      g.appendChild(kartu);
    });
  }

  async function ujiDiLab(d, tombol) {
    var teks = tombol.textContent;
    tombol.disabled = true;
    tombol.textContent = "Memuat…";
    try {
      var img = await muatGambar(d.src);
      if (d.inversi !== null) $("pilihInversi").value = String(d.inversi);
      $("langkah1").scrollIntoView({ behavior: "smooth", block: "start" });
      await A.muatKeLab(img, d.nama, true);
    } catch (e) {
      pesan(e.message, true);
    }
    tombol.disabled = false;
    tombol.textContent = teks;
  }

  function pesan(html, peringatan) {
    var el = $("dsPesan");
    el.hidden = false;
    el.className = "info" + (peringatan ? " peringatan" : "");
    el.innerHTML = html;
  }

  /* ---------------------------------------------------------------- */
  /* Proses seluruh dataset                                            */
  /* ---------------------------------------------------------------- */

  async function jalankanBatch() {
    if (D.sedangBatch) return D.batch;
    D.sedangBatch = true;
    var tombol = $("dsTombolBatch");
    tombol.disabled = true;
    $("dsProgres").hidden = false;
    $("dsPesan").hidden = true;

    var total = daftar.length * A.DAFTAR_NOISE.length * M.OPERASI.length * M.UKURAN.length * M.BENTUK.length;
    var selesai = 0, gagal = [];
    var citra = []; // hasil per citra
    var semuaBaris = [];

    for (var i = 0; i < daftar.length; i++) {
      var d = daftar[i];
      var data;
      try {
        data = await ambilData(d);
      } catch (e) {
        gagal.push(d.nama + ": " + e.message);
        selesai += total / daftar.length;
        continue;
      }
      var hasilCitra = { item: d, w: data.w, h: data.h, kompGt: M.hitungKomponen(data.gt), baris: [] };
      for (var a = 0; a < A.DAFTAR_NOISE.length; a++) {
        var n = A.DAFTAR_NOISE[a];
        var mDasar = M.hitungMetrik(data.gt, data.noisy[n]);
        hasilCitra.baris.push({ noise: n, op: A.TANPA_FILTER, ukuran: "-", bentuk: "-", iou: mDasar.iou, f1: mDasar.f1,
          komponen: M.hitungKomponen(data.noisy[n]), foreground: M.hitungForeground(data.noisy[n]) });
        for (var o = 0; o < M.OPERASI.length; o++) {
          for (var u = 0; u < M.UKURAN.length; u++) {
            for (var b = 0; b < M.BENTUK.length; b++) {
              var h = M.terapkanMorfologi(data.noisy[n], M.OPERASI[o], M.UKURAN[u], M.BENTUK[b]);
              var m = M.hitungMetrik(data.gt, h);
              hasilCitra.baris.push({ noise: n, op: M.OPERASI[o], ukuran: M.UKURAN[u] + "x" + M.UKURAN[u], bentuk: M.BENTUK[b],
                iou: m.iou, f1: m.f1, komponen: M.hitungKomponen(h), foreground: M.hitungForeground(h) });
              selesai++;
            }
          }
          var persen = Math.round((selesai / total) * 100);
          $("dsProgresIsi").style.width = persen + "%";
          $("dsProgresTeks").textContent = "Citra " + (i + 1) + "/" + daftar.length + " · " + persen + "%";
          await A.jeda();
        }
      }
      hasilCitra.baris.forEach(function (r) { semuaBaris.push(Object.assign({ citra: d }, r)); });
      citra.push(hasilCitra);
    }

    D.batch = { citra: citra, baris: semuaBaris, gagal: gagal, param: A.paramNoise(), maks: A.nilaiMaksLebar() };
    D.sedangBatch = false;
    tombol.disabled = false;
    tombol.textContent = "Proses Ulang Seluruh Dataset";
    $("dsProgresIsi").style.width = "100%";
    $("dsProgresTeks").textContent = citra.length + " citra selesai";

    if (gagal.length) {
      pesan("<strong>" + gagal.length + " foto dilewati:</strong><br/>" + gagal.join("<br/>") +
        (citra.length ? "" : "<br/>Belum ada foto yang bisa diproses. Masukkan foto ke folder <code>dataset/</code> sesuai README."), true);
    }
    tampilkanBatch();
    D.pendengar.forEach(function (fn) { try { fn(D.batch); } catch (e) { /* abaikan */ } });
    return D.batch;
  }

  /** Ringkasan angka dari hasil batch (dipakai tabel di sini dan slide presentasi). */
  function ringkasan() {
    var B = D.batch;
    if (!B || !B.citra.length) return null;
    var konfig = [A.TANPA_FILTER + "|-|-"];
    M.OPERASI.forEach(function (op) {
      M.UKURAN.forEach(function (u) {
        M.BENTUK.forEach(function (b) { konfig.push(op + "|" + u + "x" + u + "|" + b); });
      });
    });
    // rata-rata IoU per noise x konfigurasi
    var rata = {};
    A.DAFTAR_NOISE.forEach(function (n) {
      rata[n] = {};
      konfig.forEach(function (k) { rata[n][k] = { jumlah: 0, iou: 0, f1: 0 }; });
    });
    B.baris.forEach(function (r) {
      var k = r.op + "|" + r.ukuran + "|" + r.bentuk;
      var s = rata[r.noise][k];
      s.jumlah++; s.iou += r.iou; s.f1 += r.f1;
    });
    var terbaik = {};
    A.DAFTAR_NOISE.forEach(function (n) {
      konfig.forEach(function (k) {
        var s = rata[n][k];
        s.iou /= s.jumlah || 1; s.f1 /= s.jumlah || 1;
        if (k.indexOf(A.TANPA_FILTER) === 0) return;
        if (!terbaik[n] || s.iou > terbaik[n].iou) {
          var p = k.split("|");
          terbaik[n] = { op: p[0], ukuran: p[1], bentuk: p[2], iou: s.iou, f1: s.f1 };
        }
      });
      terbaik[n].iouNoisy = rata[n][A.TANPA_FILTER + "|-|-"].iou;
    });
    // terbaik per citra & noise
    var perCitra = B.citra.map(function (c) {
      var t = {};
      c.baris.forEach(function (r) {
        if (r.op === A.TANPA_FILTER) { (t[r.noise] = t[r.noise] || {}).noisy = r.iou; return; }
        var x = t[r.noise] = t[r.noise] || {};
        if (!x.r || r.iou > x.r.iou) x.r = r;
      });
      return { item: c.item, terbaik: t };
    });
    // 3x3 vs 5x5: berapa kali (citra x noise x operasi x bentuk) kernel 3x3 lebih baik
    var menang3 = 0, menang5 = 0;
    B.citra.forEach(function (c) {
      var idx = {};
      c.baris.forEach(function (r) { idx[r.noise + r.op + r.ukuran + r.bentuk] = r.iou; });
      A.DAFTAR_NOISE.forEach(function (n) {
        M.OPERASI.forEach(function (op) {
          M.BENTUK.forEach(function (b) {
            var a3 = idx[n + op + "3x3" + b], a5 = idx[n + op + "5x5" + b];
            if (a3 > a5) menang3++; else if (a5 > a3) menang5++;
          });
        });
      });
    });
    // per kategori: rata-rata IoU terbaik
    var perKategori = {};
    perCitra.forEach(function (pc) {
      var k = pc.item.kategori;
      var x = perKategori[k] = perKategori[k] || { n: 0 };
      x.n++;
      A.DAFTAR_NOISE.forEach(function (n) {
        x[n] = (x[n] || 0) + pc.terbaik[n].r.iou;
        x[n + "_noisy"] = (x[n + "_noisy"] || 0) + pc.terbaik[n].noisy;
      });
    });
    Object.keys(perKategori).forEach(function (k) {
      A.DAFTAR_NOISE.forEach(function (n) { perKategori[k][n] /= perKategori[k].n; perKategori[k][n + "_noisy"] /= perKategori[k].n; });
    });
    return { konfig: konfig, rata: rata, terbaik: terbaik, perCitra: perCitra, perKategori: perKategori,
      menang3: menang3, menang5: menang5, jumlahCitra: B.citra.length };
  }

  function namaKonfig(k) {
    var p = k.split("|");
    if (p[0] === A.TANPA_FILTER) return "Tanpa filter (noisy)";
    return p[0].charAt(0).toUpperCase() + p[0].slice(1) + " " + p[1].replace("x", "×") + " " + p[2];
  }

  function warnaPanas(nilai, min, maks) {
    var t = maks > min ? (nilai - min) / (maks - min) : 1;
    var a = 0.08 + t * 0.55;
    return "background:rgba(63,122,52," + a.toFixed(2) + ")" + (t > 0.65 ? ";color:#fff" : "");
  }

  function tampilkanBatch() {
    var R = ringkasan();
    var el = $("dsHasil");
    if (!R) { el.innerHTML = ""; return; }
    var N = A.NAMA_NOISE;
    var html = "";

    // Kartu terbaik
    html += '<h4>Konfigurasi terbaik untuk seluruh dataset (rata-rata IoU dari ' + R.jumlahCitra + ' citra)</h4><div class="kartu-terbaik">';
    A.DAFTAR_NOISE.forEach(function (n) {
      var t = R.terbaik[n], s = t.iou - t.iouNoisy;
      html += '<div class="kt' + (s > 0 ? "" : " turun") + '"><h4>' + N[n] + '</h4><div class="angka">' + f4(t.iou) + "</div>" +
        '<div class="konf">' + t.op + " · " + t.ukuran + " " + t.bentuk + "</div>" +
        '<div class="delta ' + (s > 0 ? "naik" : "turun-teks") + '">' + (s > 0 ? "▲ +" : "▼ ") + f4(s) + " dari noisy (" + f4(t.iouNoisy) + ")</div></div>";
    });
    html += "</div>";

    // Peta panas rata-rata IoU
    html += "<h4>Rata-rata IoU tiap operasi & kernel</h4><p class='catatan'>Warna makin gelap = IoU makin tinggi di kolom itu. Tanda ★ = terbaik untuk jenis noise tersebut.</p>";
    html += '<div class="tabel-wadah" style="max-height:none"><table class="mini-tabel"><thead><tr><th>Konfigurasi</th>';
    A.DAFTAR_NOISE.forEach(function (n) { html += "<th>" + N[n] + "</th>"; });
    html += "</tr></thead><tbody>";
    var minMaks = {};
    A.DAFTAR_NOISE.forEach(function (n) {
      var v = R.konfig.map(function (k) { return R.rata[n][k].iou; });
      minMaks[n] = [Math.min.apply(null, v), Math.max.apply(null, v)];
    });
    R.konfig.forEach(function (k, i) {
      html += "<tr" + (i === 0 ? " class='dasar'" : "") + "><td>" + namaKonfig(k) + "</td>";
      A.DAFTAR_NOISE.forEach(function (n) {
        var v = R.rata[n][k].iou, t = R.terbaik[n];
        var bintang = i > 0 && k === t.op + "|" + t.ukuran + "|" + t.bentuk;
        html += '<td class="angka" style="' + warnaPanas(v, minMaks[n][0], minMaks[n][1]) + '">' + (bintang ? "★ " : "") + f4(v) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table></div>";

    // Per citra
    html += "<h4>Konfigurasi terbaik per citra</h4>";
    html += '<div class="tabel-wadah" style="max-height:none"><table class="mini-tabel"><thead><tr><th>Citra</th><th>Kategori</th>';
    A.DAFTAR_NOISE.forEach(function (n) { html += "<th>" + N[n] + "</th>"; });
    html += "</tr></thead><tbody>";
    R.perCitra.forEach(function (pc) {
      html += "<tr><td>" + pc.item.nama + "</td><td>" + KATEGORI[pc.item.kategori].pendek + "</td>";
      A.DAFTAR_NOISE.forEach(function (n) {
        var x = pc.terbaik[n];
        html += "<td>" + x.r.op + " " + x.r.ukuran + " " + x.r.bentuk + "<br/><strong>" + f4(x.r.iou) + "</strong> <small class='" +
          (x.r.iou > x.noisy ? "naik" : "turun-teks") + "'>(noisy " + f4(x.noisy) + ")</small></td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table></div>";

    // Per kategori
    html += "<h4>Rata-rata IoU terbaik per kategori</h4>";
    html += '<div class="tabel-wadah" style="max-height:none"><table class="mini-tabel"><thead><tr><th>Kategori</th><th>Jumlah</th>';
    A.DAFTAR_NOISE.forEach(function (n) { html += "<th>" + N[n] + "</th>"; });
    html += "</tr></thead><tbody>";
    URUTAN_KATEGORI.forEach(function (k) {
      var x = R.perKategori[k];
      if (!x) return;
      html += "<tr><td>" + KATEGORI[k].label + "</td><td class='angka'>" + x.n + "</td>";
      A.DAFTAR_NOISE.forEach(function (n) { html += "<td class='angka'>" + f4(x[n]) + " <small>(noisy " + f4(x[n + "_noisy"]) + ")</small></td>"; });
      html += "</tr>";
    });
    html += "</tbody></table></div>";
    html += "<p class='catatan'>Kernel 3×3 lebih baik dari 5×5 pada <strong>" + R.menang3 + "</strong> perbandingan, 5×5 lebih baik pada <strong>" + R.menang5 +
      "</strong> perbandingan (per citra × noise × operasi × bentuk). Parameter noise mengikuti form Langkah 2 di Laboratorium; lebar maks " + D.batch.maks + " px.</p>";
    html += '<div class="baris-kontrol"><button type="button" class="btn btn-garis-hijau" id="dsUnduhCsv">Unduh CSV seluruh dataset</button></div>';
    el.innerHTML = html;
    $("dsUnduhCsv").addEventListener("click", function () {
      A.unduhBlob(new Blob([csvBatch()], { type: "text/csv" }), "evaluasi_seluruh_dataset.csv");
    });
  }

  function csvBatch() {
    var kepala = ["Citra", "Kategori", "Penulis", "Jenis noise", "Operasi morfologi", "Ukuran kernel", "Bentuk kernel",
      "Jumlah piksel foreground", "Jumlah connected components", "IoU", "F1-score"];
    var isi = D.batch.baris.map(function (r) {
      return [r.citra.nama, r.citra.kategori, '"' + r.citra.penulis + '"', r.noise, r.op, r.ukuran, r.bentuk, r.foreground, r.komponen, f4(r.iou), f4(r.f1)].join(",");
    });
    return kepala.join(",") + "\n" + isi.join("\n") + "\n";
  }

  /* ---------------------------------------------------------------- */

  function pasang() {
    if (!$("dsGaleri")) return;
    $("dsJumlah").textContent = daftar.length;
    tampilkanRingkasan();
    tampilkanGaleri();
    $("dsTombolBatch").addEventListener("click", jalankanBatch);
    if (location.protocol === "file:") {
      pesan("Website dibuka langsung dari file (<code>file://</code>). Foto dataset bisa dilihat, tetapi browser melarang " +
        "membaca pikselnya, sehingga <em>Uji di Lab</em> dan <em>Proses Seluruh Dataset</em> tidak bisa berjalan. " +
        "Jalankan lewat <strong>Live Server</strong> di VS Code atau buka versi GitHub Pages.", true);
    }
  }

  window.MorfoDataset = {
    daftar: daftar,
    KATEGORI: KATEGORI,
    URUTAN_KATEGORI: URUTAN_KATEGORI,
    ambilData: ambilData,
    muatGambar: muatGambar,
    jalankanBatch: jalankanBatch,
    ringkasan: ringkasan,
    namaKonfig: namaKonfig,
    sedangBatch: function () { return D.sedangBatch; },
    saatBatchSelesai: function (fn) { D.pendengar.push(fn); }
  };

  pasang();
})();

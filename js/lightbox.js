/*
 * lightbox.js – pop up untuk memperbesar gambar.
 *
 * Cara pakai dari file lain:
 *   Lightbox.buka(daftar, indeks)
 *   daftar = [{ canvas: <canvas> ATAU src: "url gambar", judul: "...", meta: "...", namaFile: "x.png" }, ...]
 *
 * Kontrol:
 *   - scroll mouse / tombol + −  : zoom
 *   - seret gambar              : geser (pan)
 *   - klik dua kali             : zoom 2× / kembali pas layar
 *   - ← →                       : gambar sebelumnya / berikutnya
 *   - 0  : pas layar,  1 : ukuran asli (1:1),  Esc : tutup
 *   - tombol Unduh di pojok kanan atas
 */
(function () {
  "use strict";

  var el = {};          // elemen-elemen lightbox
  var daftar = [];      // gambar yang sedang bisa dijelajahi
  var indeks = 0;
  var skala = 1, skalaPas = 1, tx = 0, ty = 0;
  var lebarAsli = 0, tinggiAsli = 0;
  var seret = null;     // status saat gambar diseret
  var pointer = {};     // pointer aktif (untuk pinch-zoom di HP)
  var jarakPinch = 0;
  var fokusSebelum = null;
  var baruDiseret = false; // agar melepas seretan tidak dianggap klik "tutup"

  var IKON = {
    unduh: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5 20h14v-2H5zm7-3l6-6-1.4-1.4L13 13.2V3h-2v10.2L7.4 9.6 6 11z"/></svg>',
    tutup: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>',
    kiri: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M15.4 7.4L14 6l-6 6 6 6 1.4-1.4L10.8 12z"/></svg>',
    kanan: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M8.6 16.6L10 18l6-6-6-6-1.4 1.4 4.6 4.6z"/></svg>'
  };

  function buatElemen() {
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.id = "lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Pratinjau gambar");
    lb.innerHTML =
      '<div class="lb-atas">' +
      '  <div class="lb-info"><strong class="lb-judul"></strong><span class="lb-meta"></span></div>' +
      '  <div class="lb-alat">' +
      '    <button type="button" class="lb-btn" data-aksi="kecil" title="Perkecil (−)">−</button>' +
      '    <span class="lb-persen">100%</span>' +
      '    <button type="button" class="lb-btn" data-aksi="besar" title="Perbesar (+)">+</button>' +
      '    <button type="button" class="lb-btn lb-teks" data-aksi="pas" title="Pas layar (0)">Pas</button>' +
      '    <button type="button" class="lb-btn lb-teks" data-aksi="asli" title="Ukuran asli 1:1 (1)">1:1</button>' +
      '    <button type="button" class="lb-btn lb-unduh" data-aksi="unduh" title="Unduh gambar">' + IKON.unduh + '<span>Unduh</span></button>' +
      '    <button type="button" class="lb-btn lb-tutup" data-aksi="tutup" title="Tutup (Esc)">' + IKON.tutup + '</button>' +
      '  </div>' +
      '</div>' +
      '<div class="lb-panggung"><img class="lb-gambar" alt="" draggable="false" /></div>' +
      '<button type="button" class="lb-nav lb-sebelum" data-aksi="sebelum" title="Sebelumnya (←)">' + IKON.kiri + '</button>' +
      '<button type="button" class="lb-nav lb-berikut" data-aksi="berikut" title="Berikutnya (→)">' + IKON.kanan + '</button>' +
      '<div class="lb-bawah"><span class="lb-hitung"></span><span class="lb-petunjuk">Scroll untuk zoom · seret untuk menggeser · klik dua kali untuk 2×</span></div>';
    document.body.appendChild(lb);

    el.lb = lb;
    el.panggung = lb.querySelector(".lb-panggung");
    el.img = lb.querySelector(".lb-gambar");
    el.judul = lb.querySelector(".lb-judul");
    el.meta = lb.querySelector(".lb-meta");
    el.persen = lb.querySelector(".lb-persen");
    el.hitung = lb.querySelector(".lb-hitung");
    el.sebelum = lb.querySelector(".lb-sebelum");
    el.berikut = lb.querySelector(".lb-berikut");

    lb.addEventListener("click", function (e) {
      var t = e.target.closest("[data-aksi]");
      if (!t) {
        // klik area gelap di luar gambar = tutup
        if (e.target === el.panggung && !baruDiseret) tutup();
        baruDiseret = false;
        return;
      }
      var aksi = t.dataset.aksi;
      if (aksi === "tutup") tutup();
      else if (aksi === "unduh") unduh();
      else if (aksi === "besar") zoomTengah(1.25);
      else if (aksi === "kecil") zoomTengah(1 / 1.25);
      else if (aksi === "pas") pasLayar();
      else if (aksi === "asli") ukuranAsli();
      else if (aksi === "sebelum") geserIndeks(-1);
      else if (aksi === "berikut") geserIndeks(1);
    });

    el.panggung.addEventListener("wheel", function (e) {
      e.preventDefault();
      var faktor = Math.exp(-e.deltaY * 0.0015);
      var r = el.panggung.getBoundingClientRect();
      zoomDi(faktor, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });

    el.panggung.addEventListener("dblclick", function (e) {
      var r = el.panggung.getBoundingClientRect();
      if (skala > skalaPas * 1.05) pasLayar();
      else zoomDi((skalaPas * 2.5) / skala, e.clientX - r.left, e.clientY - r.top);
    });

    el.panggung.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      baruDiseret = false;
      pointer[e.pointerId] = { x: e.clientX, y: e.clientY };
      el.panggung.setPointerCapture(e.pointerId);
      var ids = Object.keys(pointer);
      if (ids.length === 1) {
        seret = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, gerak: false };
      } else if (ids.length === 2) {
        seret = null;
        jarakPinch = jarakDuaPointer();
      }
    });
    el.panggung.addEventListener("pointermove", function (e) {
      if (!pointer[e.pointerId]) return;
      pointer[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointer);
      if (ids.length === 2 && jarakPinch) {
        var d = jarakDuaPointer();
        var a = pointer[ids[0]], b = pointer[ids[1]];
        var r = el.panggung.getBoundingClientRect();
        zoomDi(d / jarakPinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        jarakPinch = d;
        return;
      }
      if (!seret) return;
      var dx = e.clientX - seret.x, dy = e.clientY - seret.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) seret.gerak = true;
      tx = seret.tx + dx; ty = seret.ty + dy;
      terapkan();
    });
    function akhiriPointer(e) {
      if (seret && seret.gerak) baruDiseret = true;
      delete pointer[e.pointerId];
      if (Object.keys(pointer).length < 2) jarakPinch = 0;
      if (Object.keys(pointer).length === 0) seret = null;
    }
    el.panggung.addEventListener("pointerup", akhiriPointer);
    el.panggung.addEventListener("pointercancel", akhiriPointer);

    document.addEventListener("keydown", function (e) {
      if (el.lb.hidden) return;
      if (e.key === "Escape") { tutup(); e.stopPropagation(); }
      else if (e.key === "ArrowLeft") geserIndeks(-1);
      else if (e.key === "ArrowRight") geserIndeks(1);
      else if (e.key === "+" || e.key === "=") zoomTengah(1.25);
      else if (e.key === "-" || e.key === "_") zoomTengah(1 / 1.25);
      else if (e.key === "0") pasLayar();
      else if (e.key === "1") ukuranAsli();
      else return;
      e.preventDefault();
    }, true);

    window.addEventListener("resize", function () { if (!el.lb.hidden) pasLayar(); });

    el.img.addEventListener("load", function () {
      lebarAsli = el.img.naturalWidth; tinggiAsli = el.img.naturalHeight;
      var item = daftar[indeks];
      el.meta.innerHTML = (item.meta ? item.meta + " · " : "") + lebarAsli + " × " + tinggiAsli + " px";
      pasLayar();
    });
  }

  function jarakDuaPointer() {
    var ids = Object.keys(pointer);
    var a = pointer[ids[0]], b = pointer[ids[1]];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  }

  function terapkan() {
    el.img.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + skala + ")";
    // Citra biner terlihat lebih tajam tanpa penghalusan saat diperbesar
    el.img.classList.toggle("tajam", skala >= 1.5);
    el.persen.textContent = Math.round(skala * 100) + "%";
  }

  function pasLayar() {
    if (!lebarAsli) return;
    var r = el.panggung.getBoundingClientRect();
    var ruang = 0.94;
    skalaPas = Math.min((r.width * ruang) / lebarAsli, (r.height * ruang) / tinggiAsli);
    // gambar kecil (mis. 90 px) diperbesar sampai pas, gambar besar diperkecil
    skala = skalaPas;
    tx = (r.width - lebarAsli * skala) / 2;
    ty = (r.height - tinggiAsli * skala) / 2;
    terapkan();
  }

  function ukuranAsli() {
    var r = el.panggung.getBoundingClientRect();
    zoomDi(1 / skala, r.width / 2, r.height / 2);
  }

  function zoomDi(faktor, px, py) {
    var baru = Math.min(40, Math.max(skalaPas * 0.5, skala * faktor));
    faktor = baru / skala;
    tx = px - (px - tx) * faktor;
    ty = py - (py - ty) * faktor;
    skala = baru;
    terapkan();
  }

  function zoomTengah(faktor) {
    var r = el.panggung.getBoundingClientRect();
    zoomDi(faktor, r.width / 2, r.height / 2);
  }

  function sumberGambar(item) {
    if (item.src) return item.src;
    if (item.canvas) {
      if (!item._url) item._url = item.canvas.toDataURL("image/png");
      return item._url;
    }
    return "";
  }

  function tampilkan() {
    var item = daftar[indeks];
    el.judul.textContent = item.judul || "";
    el.meta.innerHTML = item.meta || "";
    el.hitung.textContent = daftar.length > 1 ? (indeks + 1) + " / " + daftar.length : "";
    el.sebelum.hidden = el.berikut.hidden = daftar.length < 2;
    lebarAsli = 0;
    el.img.alt = item.judul || "gambar";
    el.img.src = sumberGambar(item);
  }

  function geserIndeks(arah) {
    if (daftar.length < 2) return;
    indeks = (indeks + arah + daftar.length) % daftar.length;
    tampilkan();
  }

  function unduh() {
    var item = daftar[indeks];
    var nama = item.namaFile || "gambar.png";
    if (item.canvas) {
      item.canvas.toBlob(function (b) {
        var url = URL.createObjectURL(b);
        klikUnduh(url, nama);
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      }, "image/png");
    } else {
      klikUnduh(item.src, nama);
    }
  }

  function klikUnduh(url, nama) {
    var a = document.createElement("a");
    a.href = url; a.download = nama;
    document.body.appendChild(a); a.click(); a.remove();
  }

  function buka(list, i) {
    if (!el.lb) buatElemen();
    daftar = list.filter(Boolean);
    if (!daftar.length) return;
    indeks = Math.max(0, Math.min(i || 0, daftar.length - 1));
    fokusSebelum = document.activeElement;
    // Saat presentasi layar penuh, pop up harus berada di dalam elemen layar penuh agar terlihat
    var wadah = document.fullscreenElement || document.body;
    if (el.lb.parentNode !== wadah) wadah.appendChild(el.lb);
    el.lb.hidden = false;
    document.documentElement.classList.add("lb-terbuka");
    tampilkan();
    el.lb.querySelector(".lb-tutup").focus({ preventScroll: true });
  }

  function tutup() {
    if (!el.lb || el.lb.hidden) return;
    el.lb.hidden = true;
    el.img.removeAttribute("src");
    document.documentElement.classList.remove("lb-terbuka");
    if (fokusSebelum && fokusSebelum.focus) fokusSebelum.focus({ preventScroll: true });
  }

  /**
   * Membuka lightbox untuk satu elemen kartu dan menjadikan kartu lain
   * di wadah yang sama (misalnya satu galeri) sebagai gambar sebelumnya/berikutnya.
   * Setiap kartu menyimpan datanya di properti ._lb.
   */
  function bukaDariKartu(kartu, selektorWadah) {
    var wadah = kartu.closest(selektorWadah || ".galeri") || kartu.parentNode;
    var semua = Array.prototype.filter.call(wadah.querySelectorAll("[data-lb]"), function (k) { return k._lb; });
    if (semua.indexOf(kartu) < 0) semua = [kartu];
    buka(semua.map(function (k) { return k._lb; }), semua.indexOf(kartu));
  }

  window.Lightbox = { buka: buka, tutup: tutup, bukaDariKartu: bukaDariKartu, terbuka: function () { return el.lb && !el.lb.hidden; } };
})();

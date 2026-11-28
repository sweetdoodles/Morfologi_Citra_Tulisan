/*
 * =====================================================================
 *  DAFTAR DATASET KELOMPOK  –  edit file ini setelah memasukkan foto
 * =====================================================================
 *
 *  1. Simpan foto ke folder  dataset/  (sejajar dengan file ini).
 *  2. Pastikan nama file di bawah (bagian "berkas") SAMA PERSIS dengan nama foto,
 *     termasuk huruf besar-kecil dan ekstensi (.jpg / .jpeg / .png).
 *     Contoh: "01_cetak.jpg" tidak sama dengan "01_Cetak.JPG" di GitHub Pages.
 *  3. Simpan file ini (Ctrl+S) lalu refresh website.
 *
 *  Kategori yang tersedia (jangan diubah tulisannya):
 *    "cetak"     -> Tulisan cetak
 *    "spidol"    -> Tulisan tangan menggunakan spidol
 *    "pulpen"    -> Tulisan tangan menggunakan pulpen
 *    "terputus"  -> Tulisan tangan pulpen dengan goresan terputus (kondisi asli)
 *
 *  Kolom "hasilColab" (opsional): daftar gambar hasil dari Google Colab
 *  (misalnya perbandingan_*.png dari hasil_morfologi.zip) untuk ditampilkan
 *  di website. Kosongkan [] jika tidak dipakai. Lihat README bagian 6.
 *
 *  Menambah/mengurangi data: salin atau hapus satu blok { ... }, dan
 *  perhatikan tanda koma di antara blok.
 * =====================================================================
 */
window.DAFTAR_DATASET = [
  {
    berkas: "01_cetak.jpg",
    kategori: "cetak",
    penulis: "-",
    keterangan: "Teks materi TWK hasil cetak (pembanding).",
    hasilColab: []
  },

  // ---------- Tulisan tangan: spidol (kondisi normal) ----------
  { berkas: "02_spidol_penulis1.jpg", kategori: "spidol", penulis: "Penulis 1", keterangan: "Goresan normal.", hasilColab: [] },
  { berkas: "03_spidol_penulis2.jpg", kategori: "spidol", penulis: "Penulis 2", keterangan: "Goresan normal.", hasilColab: [] },
  { berkas: "04_spidol_penulis3.jpg", kategori: "spidol", penulis: "Penulis 3", keterangan: "Goresan normal.", hasilColab: [] },

  // ---------- Tulisan tangan: pulpen (kondisi normal) ----------
  { berkas: "05_pulpen_penulis1.jpg", kategori: "pulpen", penulis: "Penulis 1", keterangan: "Goresan normal.", hasilColab: [] },
  { berkas: "06_pulpen_penulis2.jpg", kategori: "pulpen", penulis: "Penulis 2", keterangan: "Goresan normal.", hasilColab: [] },
  { berkas: "07_pulpen_penulis3.jpg", kategori: "pulpen", penulis: "Penulis 3", keterangan: "Goresan normal.", hasilColab: [] },

  // ---------- Tulisan tangan: pulpen dengan goresan terputus ----------
  { berkas: "08_terputus_penulis1.jpg", kategori: "terputus", penulis: "Penulis 1", keterangan: "Tinta tidak keluar merata.", hasilColab: [] },
  { berkas: "09_terputus_penulis2.jpg", kategori: "terputus", penulis: "Penulis 2", keterangan: "Tinta tidak keluar merata.", hasilColab: [] },
  { berkas: "10_terputus_penulis3.jpg", kategori: "terputus", penulis: "Penulis 3", keterangan: "Tinta tidak keluar merata.", hasilColab: [] }
];

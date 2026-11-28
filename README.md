# MorfoCitra – Morphological Filtering pada Citra Tulisan

Website mini proyek mata kuliah **Pengolahan Citra Digital**, Kelompok 7, Teknologi Informasi Universitas Udayana:

> **Implementasi Morphological Filtering untuk Mengurangi Noise pada Citra Tulisan Menggunakan Operasi Morfologi Matematis**

| Nama | NIM |
|---|---|
| Nanda Aulia Rahman | 2505551110 |
| Ni Wayan Silpia Gita Maharani | 2505551119 |
| Ida Ayu Putu Audrey Tara Cahyarani | 2505551128 |

Dosen pengampu: Dr. Ir. I Wayan Agus Surya Darma, S.Kom., M.T.

Website ini adalah versi web dari notebook Google Colab (`notebook/Morphological_Filtering_Citra_Tulisan.ipynb`) **sekaligus bahan presentasi**, jadi kelompok tidak perlu membuat PPT. Semua proses berjalan langsung di browser dengan JavaScript murni:

- tidak perlu server, Python, atau instalasi library;
- gambar yang diunggah **tidak dikirim ke mana pun**;
- bisa di-hosting **gratis** di GitHub Pages.

---

## Daftar Isi

1. [Fitur](#1-fitur)
2. [Struktur folder](#2-struktur-folder)
3. [Persiapan alat (sekali saja)](#3-persiapan-alat-sekali-saja)
4. [Menjalankan website di laptop](#4-menjalankan-website-di-laptop)
5. [Memasukkan foto dataset kelompok](#5-memasukkan-foto-dataset-kelompok)
6. [(Opsional) Menampilkan hasil dari Google Colab](#6-opsional-menampilkan-hasil-dari-google-colab)
7. [Membuat repository GitHub dan mengunggah proyek](#7-membuat-repository-github-dan-mengunggah-proyek)
8. [Menayangkan website dengan GitHub Pages](#8-menayangkan-website-dengan-github-pages)
9. [Memperbarui website setelah ada perubahan](#9-memperbarui-website-setelah-ada-perubahan)
10. [Kerja kelompok di GitHub](#10-kerja-kelompok-di-github)
11. [Cara memakai website](#11-cara-memakai-website)
12. [Mode presentasi](#12-mode-presentasi)
13. [Mengubah isi dan tampilan](#13-mengubah-isi-dan-tampilan)
14. [Hubungan dengan notebook Colab](#14-hubungan-dengan-notebook-colab)
15. [Checklist sebelum presentasi](#15-checklist-sebelum-presentasi)
16. [Troubleshooting](#16-troubleshooting)

---

## 1. Fitur

| Bagian | Isi | Setara di Colab |
|---|---|---|
| Navigasi | Menu yang sedang dilihat tetap **hijau** (dengan titik di bawahnya) selama halaman berada di bagian itu, baik saat diklik maupun saat di-scroll | – |
| Pop up gambar | **Klik gambar mana pun** (preprocessing, noise, hasil morfologi, foto dataset, gambar di slide) → gambar terbuka besar. Bisa zoom (scroll mouse, tombol + −, pinch di HP), geser, pindah gambar dengan ← →, dan **unduh lewat tombol di pojok kanan atas** | – |
| Dataset | Galeri 10 foto kelompok, tabel kategori, filter per kategori, tombol **Uji di Lab**, dan **Proses Seluruh Dataset** (peta panas IoU, hasil per citra, per kategori, CSV) | Cell 2–9, untuk semua foto |
| Lab 1. Upload & preprocessing | Upload/drag gambar, grayscale, Gaussian blur 3×3, Otsu, inversi otomatis/manual | Cell 2–3 |
| Lab 2. Noise sintetis | Salt-and-pepper, bintik putih, lubang hitam, goresan terputus; parameter dan seed bisa diatur | Cell 4 |
| Lab 3. Morphological filtering | Erosion, dilation, opening, closing × kernel 3×3/5×5 × persegi/elips = 64 citra | Cell 5–6 |
| Lab 4. Evaluasi | Piksel foreground, connected components, IoU, F1-score; tabel bisa diurutkan dan difilter | Cell 7 |
| Lab 5. Analisis otomatis | Konfigurasi terbaik, 3×3 vs 5×5, kasus "lebih bersih tapi IoU turun", keterbatasan, draft kesimpulan | Cell 9 |
| Presentasi | 20 slide layar penuh di dalam website, dibagi untuk 3 pembicara, dengan slide interaktif yang menampilkan dataset dan hasil morfologi secara langsung | – |
| Unduhan | PNG (lewat pop up), CSV, TXT, ZIP `hasil_morfologi.zip` | Cell 8 |

Algoritma morfologi (erosion, dilation, opening, closing, kernel elips) sudah diuji dan **hasilnya sama persis piksel demi piksel dengan OpenCV**, begitu juga ambang Otsu dan jumlah connected components.

---

## 2. Struktur folder

```
morfologi-citra-tulisan/
├── index.html                 ← halaman utama + ISI SLIDE PRESENTASI (di bagian bawah)
├── README.md                  ← file ini
├── css/
│   └── style.css              ← tampilan: warna hijau, font Montserrat, pop up, slide
├── js/
│   ├── morfologi.js           ← INTI: Otsu, noise, erosion/dilation/opening/closing, IoU, F1
│   ├── app.js                 ← laboratorium + menu navigasi aktif
│   ├── lightbox.js            ← pop up gambar (zoom, geser, unduh)
│   ├── dataset.js             ← galeri dataset + proses seluruh dataset
│   ├── presentasi.js          ← mode presentasi
│   └── zip.js                 ← pembuat file ZIP
├── dataset/
│   ├── daftar-dataset.js      ← DAFTAR FOTO DATASET (edit file ini)
│   ├── 01_cetak.jpg           ← foto-foto dataset kalian (ditambahkan sendiri)
│   ├── 02_spidol_penulis1.jpg
│   └── ...
└── notebook/
    └── Morphological_Filtering_Citra_Tulisan.ipynb   ← notebook Colab
```

Jangan mengubah nama folder `css`, `js`, `dataset`, dan `notebook` karena `index.html` memanggil file di dalamnya dengan alamat tersebut.

---

## 3. Persiapan alat (sekali saja)

### 3.1 Install Visual Studio Code

1. Buka <https://code.visualstudio.com/>, klik **Download** sesuai sistem operasi.
2. Jalankan installer. Di Windows, centang **Add "Open with Code" action…** (dua-duanya) dan **Add to PATH**.
3. Buka VS Code.

### 3.2 Install Git

1. Buka <https://git-scm.com/downloads> dan unduh sesuai sistem operasi.
2. Windows: klik **Next** terus (pengaturan bawaan sudah cukup). Boleh memilih **Use Visual Studio Code as Git's default editor**.
3. macOS: buka Terminal, ketik `git --version`; jika belum ada, macOS menawarkan instalasi.
4. Cek: di VS Code buka **Terminal → New Terminal**, ketik `git --version`. Jika muncul `git version 2.x.x`, Git siap.

> Jika hanya ingin mengunggah lewat website GitHub (Cara A di bagian 7), Git tidak wajib.

### 3.3 Atur identitas Git

```bash
git config --global user.name "Nama Kamu"
git config --global user.email "emailkamu@example.com"
```

### 3.4 Buat akun GitHub

Daftar di <https://github.com/signup>. Gunakan email yang sama dengan langkah 3.3.

### 3.5 Install ekstensi VS Code

Klik ikon **Extensions** (`Ctrl+Shift+X`), cari dan install:

| Ekstensi | Kegunaan |
|---|---|
| **Live Server** (Ritwick Dey) | Menjalankan website di browser dan refresh otomatis. **Wajib** agar fitur dataset bisa membaca foto. |
| **Jupyter** (opsional) | Membuka file `.ipynb` di VS Code |

---

## 4. Menjalankan website di laptop

1. **Ekstrak** ZIP proyek ini, misalnya ke `Documents/morfologi-citra-tulisan`.
   Pastikan saat folder dibuka isinya langsung `index.html`, `css`, `js`, `dataset`, dan seterusnya, **bukan** folder di dalam folder.
2. VS Code → **File → Open Folder…** → pilih folder `morfologi-citra-tulisan`. Jika ditanya *"Do you trust the authors…"*, klik **Yes, I trust the authors**.
3. Klik kanan `index.html` → **Open with Live Server** (atau klik **Go Live** di pojok kanan bawah).
4. Browser terbuka di alamat seperti `http://127.0.0.1:5500/index.html`.
5. Setiap kali file disimpan (`Ctrl+S`), browser refresh otomatis.

> **Mengapa harus Live Server?** Jika `index.html` dibuka dengan klik dua kali (alamat diawali `file://`), browser melarang JavaScript membaca piksel foto dari folder. Foto dataset tetap terlihat, tetapi **Uji di Lab**, **Proses Seluruh Dataset**, dan slide contoh hasil tidak bisa memproses foto. Lewat Live Server atau GitHub Pages semuanya berjalan normal.

> **Font Montserrat** dimuat dari Google Fonts, jadi butuh internet. Tanpa internet website tetap jalan dengan font cadangan.

---

## 5. Memasukkan foto dataset kelompok

Dataset sesuai laporan (Tabel III.1) terdiri dari 10 citra:

| No | Nama file yang disarankan | Kategori (`kategori`) | Penulis |
|---|---|---|---|
| 1 | `01_cetak.jpg` | `cetak` | – |
| 2–4 | `02_spidol_penulis1.jpg`, `03_spidol_penulis2.jpg`, `04_spidol_penulis3.jpg` | `spidol` | Penulis 1–3 |
| 5–7 | `05_pulpen_penulis1.jpg`, `06_pulpen_penulis2.jpg`, `07_pulpen_penulis3.jpg` | `pulpen` | Penulis 1–3 |
| 8–10 | `08_terputus_penulis1.jpg`, `09_terputus_penulis2.jpg`, `10_terputus_penulis3.jpg` | `terputus` | Penulis 1–3 |

### 5.1 Siapkan foto

- Foto/scan **tegak lurus** di atas kertas, cahaya merata, tanpa bayangan tangan atau HP.
- **Crop** hanya area tulisan (buang tepi meja, jari, dan bayangan). Di HP bisa memakai fitur edit/crop bawaan galeri.
- Lebar sekitar **800–1600 px** sudah cukup (website otomatis memperkecil ke "Lebar maks", bawaan 800 px). Foto 12 MP boleh, hanya prosesnya lebih lama dimuat.
- Format **.jpg** atau **.png**. Ukuran file usahakan di bawah 1–2 MB per foto agar website cepat dibuka (bisa dikecilkan di <https://squoosh.app>).
- Gunakan foto **bersih** (tanpa noise buatan). Noise ditambahkan oleh program; foto yang diunggah dianggap ground truth.

### 5.2 Ganti nama file

Ganti nama setiap foto sesuai tabel di atas. Aturan penting:

- **Huruf kecil semua**, tanpa spasi (pakai `_`), misalnya `05_pulpen_penulis1.jpg`.
- Perhatikan ekstensi. Di Windows, aktifkan **View → Show → File name extensions** agar terlihat apakah file sebenarnya `.jpg`, `.jpeg`, atau `.png`. Foto iPhone (`.heic`) harus dikonversi dulu ke `.jpg`.
- GitHub Pages **membedakan huruf besar-kecil**: `01_Cetak.JPG` ≠ `01_cetak.jpg`.

### 5.3 Salin ke folder `dataset/`

Salin kesepuluh foto ke folder `dataset/` (sejajar dengan `daftar-dataset.js`). Bisa lewat File Explorer/Finder, atau seret foto ke folder `dataset` di panel Explorer VS Code.

### 5.4 Sesuaikan `dataset/daftar-dataset.js`

Buka `dataset/daftar-dataset.js` di VS Code. Setiap foto ditulis sebagai satu blok:

```js
{ berkas: "05_pulpen_penulis1.jpg", kategori: "pulpen", penulis: "Penulis 1", keterangan: "Goresan normal.", hasilColab: [] },
```

| Kolom | Isi |
|---|---|
| `berkas` | Nama file foto di folder `dataset/` (harus sama persis) |
| `kategori` | Salah satu dari `"cetak"`, `"spidol"`, `"pulpen"`, `"terputus"` |
| `penulis` | Bebas, misalnya `"Penulis 1"` atau nama orangnya (`"-"` untuk tulisan cetak) |
| `keterangan` | Catatan singkat yang tampil di kartu |
| `hasilColab` | Opsional, lihat bagian 6. Biarkan `[]` jika tidak dipakai |
| `inversi` | Opsional. Tambahkan `inversi: true` atau `inversi: false` jika hasil biner foto itu terbalik |

- Jika nama file kalian sudah sama dengan contoh, **tidak perlu mengubah apa pun**.
- Menambah foto: salin satu blok `{ ... }`, tempel di bawahnya, ubah isinya. Pastikan ada **koma** di antara blok.
- Mengurangi foto: hapus bloknya.
- Jumlah per kategori, tabel, galeri, dan slide presentasi menyesuaikan otomatis.

Simpan (`Ctrl+S`) lalu lihat bagian **Dataset** di website. Kartu bertuliskan **"Foto belum ada"** berarti nama file di `daftar-dataset.js` tidak cocok dengan file di folder.

### 5.5 Periksa hasil biner setiap foto

Klik **Uji di Lab** pada setiap foto, lalu lihat **Citra biner (ground truth)** di Langkah 1:

- Huruf harus **putih di latar hitam** dan utuh.
- Jika terbalik → tambahkan `inversi: true` (atau `false`) pada foto itu di `daftar-dataset.js`.
- Jika huruf bolong/hilang atau latar penuh bercak → foto terlalu gelap/berbayang; ambil ulang atau crop lebih rapat.

### 5.6 Lihat hasil morfologi seluruh dataset

Di bagian Dataset, klik **Proses Seluruh Dataset**. Untuk 10 foto dengan lebar 800 px prosesnya sekitar 10–60 detik tergantung laptop. Hasilnya:

1. Konfigurasi terbaik per jenis noise (rata-rata IoU seluruh foto).
2. Peta panas rata-rata IoU untuk 16 kombinasi operasi × ukuran × bentuk kernel.
3. Konfigurasi terbaik per foto.
4. Rata-rata IoU terbaik per kategori (cetak, spidol, pulpen, terputus).
5. Tombol **Unduh CSV seluruh dataset** untuk lampiran laporan.

> **Privasi:** jika repository dibuat *public*, foto tulisan tangan di folder `dataset/` bisa dilihat siapa pun. Pastikan foto tidak memuat nama lengkap, NIM, tanda tangan, atau data pribadi lain yang tidak ingin dibagikan.

---

## 6. (Opsional) Menampilkan hasil dari Google Colab

Angka di laporan boleh diambil dari Colab. Agar gambar hasil Colab juga bisa dibuka di website:

1. Jalankan notebook di Colab untuk satu foto, unduh `hasil_morfologi.zip`, lalu ekstrak.
2. Buat folder, misalnya `dataset/hasil/01_cetak/`, lalu salin gambar yang ingin ditampilkan (misalnya `perbandingan_*.png`). Tidak perlu menyalin semua 64 file `filter_*.png`.
3. Di `daftar-dataset.js`, isi `hasilColab` dengan alamat gambar **relatif terhadap folder `dataset/`**:

```js
{
  berkas: "01_cetak.jpg", kategori: "cetak", penulis: "-", keterangan: "Teks TWK hasil cetak.",
  hasilColab: [
    "hasil/01_cetak/perbandingan_salt_pepper_3x3_persegi.png",
    "hasil/01_cetak/perbandingan_bintik_putih_3x3_persegi.png",
    "hasil/01_cetak/perbandingan_lubang_hitam_3x3_persegi.png",
    "hasil/01_cetak/perbandingan_goresan_terputus_3x3_persegi.png"
  ]
},
```

4. Kartu foto itu akan menampilkan tombol **Hasil Colab (4)** yang membuka gambar-gambar tersebut di pop up.

Ulangi untuk foto lain jika diperlukan.

---

## 7. Membuat repository GitHub dan mengunggah proyek

Pilih **satu** cara. **Cara A** paling mudah (tanpa Git), **Cara B** lewat tombol VS Code, **Cara C** lewat terminal.

### Cara A – Upload lewat website GitHub (paling mudah)

1. Login ke <https://github.com>, klik **+** di pojok kanan atas → **New repository**.
2. Isi:
   - **Repository name:** `morfologi-citra-tulisan`
   - **Description:** `Morphological filtering untuk mengurangi noise pada citra tulisan – Kelompok 7 PCD`
   - Pilih **Public** (agar GitHub Pages gratis bisa dipakai).
   - **Jangan** centang *Add a README file*.
3. Klik **Create repository**.
4. Di halaman repository yang masih kosong, klik tautan **uploading an existing file**.
5. Buka folder proyek di File Explorer/Finder, **pilih semua isinya** (`index.html`, `README.md`, folder `css`, `js`, `dataset`, `notebook`), lalu **seret** ke halaman GitHub.
   > Seret **isi** folder, bukan folder `morfologi-citra-tulisan`-nya, agar `index.html` berada di root repository.
   > Gunakan Chrome/Edge agar folder ikut terunggah beserta isinya.
6. Tunggu sampai semua file tercantum, tulis pesan di **Commit changes** (misalnya `Versi pertama`), klik **Commit changes**.
7. Periksa: halaman repository harus menampilkan `index.html` dan folder `css`, `js`, `dataset`, `notebook` di daftar paling atas.

Menambah/mengganti foto nanti: buka folder `dataset` di GitHub → **Add file → Upload files** → seret foto → **Commit changes**. Mengedit `daftar-dataset.js`: buka filenya → ikon pensil (**Edit**) → ubah → **Commit changes**.

### Cara B – Lewat tombol di VS Code

1. Buka folder proyek di VS Code, klik ikon **Source Control** (`Ctrl+Shift+G`).
2. Klik **Publish to GitHub**. (Jika yang muncul **Initialize Repository**, klik itu, tulis pesan misalnya `Versi pertama`, klik **Commit**, lalu klik **Publish Branch**.)
3. Login GitHub saat diminta (klik **Allow**, login di browser, kembali ke VS Code).
4. Pilih **Publish to GitHub public repository**, beri nama `morfologi-citra-tulisan`.
5. Centang semua file → **OK**. Setelah selesai klik **Open on GitHub**.

### Cara C – Lewat terminal

**Langkah 1:** buat repository kosong di GitHub seperti Cara A langkah 1–3 (tanpa README).

**Langkah 2:** di terminal VS Code (pastikan berada di folder proyek):

```bash
git init
git add .
git commit -m "Versi pertama website morphological filtering"
git branch -M main
git remote add origin https://github.com/username-kamu/morfologi-citra-tulisan.git   # GANTI username-kamu
git push -u origin main
```

Saat `git push` pertama, pilih **Sign in with your browser**. Jika diminta password di terminal, gunakan Personal Access Token: **GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token**, centang `repo`, tempel token sebagai password.

---

## 8. Menayangkan website dengan GitHub Pages

1. Buka repository di GitHub → tab **Settings** → menu **Pages** di kiri.
2. **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main`, folder `/ (root)` → **Save**.
3. Tunggu 1–3 menit, refresh halaman. Muncul: **"Your site is live at `https://username-kamu.github.io/morfologi-citra-tulisan/`"**.
4. Klik **Visit site**. Link ini yang dibagikan ke dosen dan dipakai saat presentasi.
5. (Opsional) Di halaman utama repository, klik ikon gerigi di samping **About** → centang **Use your GitHub Pages website**.

Status deploy bisa dilihat di tab **Actions** (centang hijau = berhasil).

**Link langsung ke presentasi:** `https://username-kamu.github.io/morfologi-citra-tulisan/#presentasi`
(atau `#presentasi-5` untuk langsung ke slide 5).

---

## 9. Memperbarui website setelah ada perubahan

**Lewat website GitHub:** upload/edit file seperti di Cara A → **Commit changes**.

**Lewat VS Code:** simpan file → **Source Control** (`Ctrl+Shift+G`) → tulis pesan → **Commit** → **Sync Changes**.

**Lewat terminal:**

```bash
git add .
git commit -m "Tambah foto dataset"
git push
```

GitHub Pages memperbarui website dalam 1–3 menit. Jika belum berubah, tekan `Ctrl+F5` (hard refresh).

---

## 10. Kerja kelompok di GitHub

1. Pemilik repository: **Settings → Collaborators → Add people**, masukkan username GitHub anggota lain.
2. Anggota menerima undangan dari email, lalu:
   ```bash
   git clone https://github.com/username-kamu/morfologi-citra-tulisan.git
   ```
3. **Sebelum mulai bekerja** selalu `git pull`. Setelah selesai: `git add .` → `git commit -m "..."` → `git push`.
4. Bagi file agar tidak bentrok, misalnya:
   - Nanda: slide bagian 1 di `index.html` (cari `PRESENTASI`) dan teks konsep
   - Silpia: `dataset/` (foto + `daftar-dataset.js`) dan slide bagian 2
   - Audrey: slide bagian 3, analisis hasil, dan pengujian demo

Jika muncul *merge conflict*, VS Code menampilkan pilihan **Accept Current / Accept Incoming / Accept Both**. Pilih yang benar, simpan, commit lagi.

---

## 11. Cara memakai website

### Navigasi
Menu di navbar otomatis **hijau** sesuai bagian yang sedang dilihat (Beranda, Konsep, Alur, Dataset, Eksperimen, Hasil). Di layar kecil, buka menu lewat ikon ☰.

### Pop up gambar
- **Klik** gambar mana pun → gambar tampil besar.
- **Scroll mouse** / tombol **+ −** / pinch (HP): zoom. **Seret**: geser. **Klik dua kali**: zoom 2,5× / kembali.
- **Pas** = pas layar, **1:1** = ukuran piksel asli. Saat diperbesar, piksel ditampilkan tajam agar noise terlihat jelas.
- **← →** atau tombol panah: gambar lain di galeri yang sama.
- **Unduh** (pojok kanan atas): menyimpan gambar sebagai PNG dengan nama sesuai jenis noise/operasi/kernel.
- **Esc** atau klik area gelap: tutup.

### Laboratorium (satu gambar)
1. Upload gambar (atau **Uji di Lab** dari galeri dataset, atau **Pakai gambar contoh**). Periksa citra biner: huruf putih di latar hitam; jika terbalik ubah **Inversi**.
2. Atur parameter noise (opsional) → **Buat Noise**.
3. **Jalankan 64 Konfigurasi**. Pilih jenis noise, ukuran, dan bentuk kernel untuk membandingkan.
4. Lihat **Evaluasi** (klik judul kolom untuk mengurutkan) dan **Analisis Otomatis**.
5. Unduh CSV, TXT, atau ZIP.

Parameter noise di Langkah 2 juga dipakai oleh **Proses Seluruh Dataset** dan slide presentasi.

---

## 12. Mode presentasi

Buka lewat tombol **Presentasi** di navbar, tombol **▶ Mulai Presentasi** di beranda, atau alamat `…/index.html#presentasi`.

### Tombol keyboard

| Tombol | Fungsi |
|---|---|
| `→`, `Spasi`, `PageDown` | Slide berikutnya (pointer/clicker presentasi juga bisa) |
| `←`, `PageUp` | Slide sebelumnya |
| `Home` / `End` | Slide pertama / terakhir |
| `F` | Layar penuh (tekan lagi atau `Esc` untuk keluar) |
| `N` | Tampilkan/sembunyikan catatan pembicara |
| `Esc` | Tutup presentasi |

Di HP/tablet bisa geser (swipe) kiri/kanan. Slide otomatis menyesuaikan ukuran layar/proyektor (rasio 16:9).

### Susunan slide dan pembagian pembicara

| No | Slide | Pembicara |
|---|---|---|
| 1–7 | Sampul, alur presentasi, latar belakang, rumusan & tujuan, dasar teori, structuring element, 4 operasi | Nanda Aulia Rahman |
| 8–13 | State of the art, research gap, metode & alur, dataset, preprocessing, noise sintetis | Ni Wayan Silpia Gita Maharani |
| 14–20 | Desain eksperimen & metrik, contoh hasil (interaktif), hasil seluruh dataset, pembahasan, kesimpulan, demo, penutup | Ida Ayu Putu Audrey Tara Cahyarani |

Nama pembicara tampil di pojok kiri bawah. Slide 2 (Alur Presentasi) disusun otomatis dari pembagian ini, dan judulnya bisa diklik untuk lompat ke slide tersebut.

### Slide yang terisi otomatis
- **Dataset (11):** tabel kategori dan thumbnail foto dari `daftar-dataset.js`.
- **Preprocessing (12) & Noise (13):** memakai foto dataset pertama yang tersedia.
- **Contoh hasil (15):** pilih foto, jenis noise, ukuran, dan bentuk kernel; hasil 4 operasi dihitung langsung. Klik gambar untuk memperbesar.
- **Hasil seluruh dataset (16), Pembahasan (17), Kesimpulan (18):** terisi dari **Proses Seluruh Dataset**. Jika belum dijalankan, slide 16 menampilkan tombol untuk memprosesnya.

> **Tips:** sebelum presentasi dimulai, buka website, klik **Proses Seluruh Dataset** di bagian Dataset, baru masuk ke mode presentasi. Hasilnya tersimpan selama halaman tidak di-refresh.

---

## 13. Mengubah isi dan tampilan

| Ingin mengubah | Lokasi |
|---|---|
| Teks slide | `index.html`, cari komentar `PRESENTASI`. Satu slide = satu `<section class="slide">` |
| Pembicara suatu slide | Atribut `data-pembicara="..."` pada `<section class="slide">` |
| Judul slide di daftar alur | Atribut `data-judul="..."` |
| Catatan pembicara | `<aside class="catatan-pembicara">` di dalam slide |
| Menambah slide | Salin satu `<section class="slide">…</section>` lengkap, tempel di posisi yang diinginkan |
| Poin "Pemeriksaan visual" di slide Pembahasan | `index.html`, slide 17, ganti dengan hasil pengamatan kelompok |
| Daftar foto dataset | `dataset/daftar-dataset.js` |
| Warna | `css/style.css`, bagian `:root` paling atas |
| Font | `index.html` (tautan Google Fonts) dan `font-family` di `style.css` |
| Nama anggota di footer | `index.html`, bagian `<footer>` |
| Nilai bawaan parameter noise | `index.html`, atribut `value` pada `paramP`, `paramBintik`, dst. |

Bagian slide dengan atribut `data-isi="..."` diisi oleh `js/presentasi.js`; jangan dihapus jika ingin isinya tetap otomatis.

---

## 14. Hubungan dengan notebook Colab

- Logika website diterjemahkan dari notebook Colab. Fungsi di `js/morfologi.js` diberi nama mirip: `noiseSaltPepper`, `terapkanMorfologi`, `hitungMetrik`, `hitungKomponen`.
- Notebook memproses **satu gambar per jalan**. Untuk 10 foto, jalankan ulang notebook untuk tiap foto, atau gunakan **Proses Seluruh Dataset** di website.
- **Angka website bisa sedikit berbeda dari Colab** walaupun gambar dan seed sama: pembangkit angka acak JavaScript berbeda dengan NumPy (posisi noise berbeda), dan cara browser memperkecil gambar sedikit berbeda dengan OpenCV. Operasi morfologinya identik dengan OpenCV.
- Untuk **angka di laporan**, pilih satu sumber (Colab **atau** website) dan konsisten. Sebutkan sumbernya di metodologi.
- Membuka notebook: upload `notebook/Morphological_Filtering_Citra_Tulisan.ipynb` ke Colab (**File → Upload notebook**), atau jika repository public:
  `https://colab.research.google.com/github/username-kamu/morfologi-citra-tulisan/blob/main/notebook/Morphological_Filtering_Citra_Tulisan.ipynb`

---

## 15. Checklist sebelum presentasi

- [ ] Semua 10 foto tampil di bagian Dataset (tidak ada kartu "Foto belum ada").
- [ ] Citra biner setiap foto benar (huruf putih, latar hitam).
- [ ] **Proses Seluruh Dataset** sudah dijalankan; slide 16–18 terisi angka.
- [ ] Poin "Pemeriksaan visual" di slide Pembahasan sudah diganti dengan pengamatan kelompok.
- [ ] Angka di slide sama dengan angka di laporan (sumber dan parameter noise sama).
- [ ] Website dibuka dari link GitHub Pages (bukan klik dua kali file).
- [ ] Coba tombol `F` (layar penuh) dan clicker di laptop yang dipakai presentasi.
- [ ] Siapkan cadangan: folder proyek di flashdisk + Live Server, jika internet kampus bermasalah.

---

## 16. Troubleshooting

| Masalah | Solusi |
|---|---|
| Kartu dataset "Foto belum ada" | Nama file di `daftar-dataset.js` tidak sama persis dengan file di `dataset/` (cek huruf besar-kecil dan `.jpg`/`.jpeg`/`.png`). |
| "Browser menolak membaca piksel gambar" | Website dibuka lewat `file://`. Jalankan dengan Live Server atau buka link GitHub Pages. |
| Slide contoh memakai "Contoh sintetis" | Foto dataset belum ada atau website dibuka lewat `file://`. |
| Hasil biner foto terbalik | Tambahkan `inversi: true` / `false` pada foto itu di `daftar-dataset.js`. |
| Proses Seluruh Dataset lambat | Kecilkan **Lebar maks** di Laboratorium (misalnya 600) atau kecilkan ukuran foto. |
| Menu tidak berubah hijau | Pastikan `js/app.js` versi terbaru ikut ter-upload; tekan `Ctrl+F5`. |
| Klik gambar tidak membuka pop up | Pastikan `js/lightbox.js` ada di GitHub dan dipanggil di `index.html`. |
| Layar penuh tidak jalan | Beberapa browser memblokir layar penuh di dalam iframe/preview. Buka website di tab biasa. |
| `git` tidak dikenali | Git belum terinstall atau VS Code belum di-restart. |
| `fatal: not a git repository` | Terminal tidak berada di folder proyek. Buka lewat **File → Open Folder**. |
| `remote origin already exists` | `git remote set-url origin https://github.com/username-kamu/morfologi-citra-tulisan.git` |
| `failed to push some refs` / `rejected` | Jalankan `git pull origin main --allow-unrelated-histories`, lalu `git push`. |
| `Authentication failed` | Login lewat browser atau pakai Personal Access Token (bagian 7). |
| GitHub Pages 404 | Tunggu 1–3 menit; pastikan `index.html` di **root** repository dan branch `main` / `/(root)`. |
| Website tanpa warna/gaya | Folder `css`/`js` tidak ter-upload atau namanya berubah. |
| Upload lewat website gagal untuk folder | Gunakan Chrome/Edge, atau upload per folder: masuk ke folder di GitHub → **Add file → Upload files**. |
| Tombol **Go Live** tidak muncul | Live Server belum terinstall, atau proyek dibuka sebagai file tunggal, bukan lewat **Open Folder**. |
| ZIP tidak terunduh | Izinkan unduhan untuk situs ini di browser, lalu klik lagi. |

---

**Teknologi:** HTML, CSS, JavaScript murni (tanpa framework, tanpa library eksternal) · Font Montserrat (Google Fonts)

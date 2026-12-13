# Perubahan & Tambahan dari Project Plan

**Tim:** A26-CS002 · **UMKM:** Sejuzz · **Use case:** Sistem Estimasi Hasil Produksi Jus Berdasarkan Berat Buah
**Terakhir diperbarui:** 11 November 2026

Dokumen ini mencatat semua yang **berbeda dari Project Plan awal**: fitur tambahan, perubahan pengguna/akses, perubahan teknis, dan pembagian tugas, beserta alasannya.

Keterangan status:
- ✅ **Selesai (frontend)**: sudah jalan di web memakai data buah dari dataset DS / backend
- 🔄 **Menunggu backend / AI / DS**: tampilan siap, menunggu endpoint atau data
- 📝 **Rencana**: belum dikerjakan

---

## Ringkasan

| No | Perubahan | Jenis | Status |
|---|---|---|---|
| 1 | Buah Kombinasi (2 buah sekaligus) | Fitur tambahan | ✅ FE · ✅ BE |
| 2 | Target Cup → Kebutuhan Buah | Fitur tambahan | ✅ FE · ✅ BE |
| 3 | Kehilangan produksi (%) | Fitur tambahan | ✅ FE · ✅ BE |
| 4 | Riwayat perhitungan | Fitur tambahan | ✅ FE · ✅ BE (tanpa hapus) |
| 5 | Halaman Insight | Fitur tambahan | ✅ (dihitung di FE) |
| 6 | Rincian berat isi & kulit dipisah | Perbaikan tampilan | ✅ |
| 7 | Chatbot AI | Fitur tambahan | ✅ FE · ✅ BE |
| 8 | Model ML tambahan (sentimen / prediksi yield) | Fitur tambahan (opsional) | 📝 belum diputuskan |
| 9 | Kalkulator bebas; Takaran, Riwayat, Insight wajib login owner | Perubahan pengguna & akses | ✅ FE · ✅ BE |
| 10 | Struktur database lebih dari satu tabel | Perubahan teknis | 🔄 BE |
| 11 | Detail teknologi & desain antarmuka | Perubahan teknis | ✅ |
| 12 | Pembagian tugas Full-Stack | Perubahan tim | – |

**Yang tetap sama:** masalah utama, pengguna utama (owner Sejuzz), alur inti (pilih buah → isi berat/jumlah → pilih ukuran cup → hasil cup & sisa buah), pengaturan takaran per cup, dan batasan yang tidak dikerjakan (stok otomatis, transaksi, perhitungan keuntungan, integrasi Majoo/Excel, multi-outlet, pembukuan).

---

## A. Fitur tambahan

### 1. Buah Kombinasi
- **Sebelumnya (Project Plan):** perhitungan hanya untuk satu jenis buah.
- **Sekarang:** pengguna memilih **Buah A + Buah B (bebas, dari semua buah)** dan mengisi berat/jumlah masing-masing. Web menampilkan:
  - **total cup = cup dari Buah A + cup dari Buah B** (tiap buah memakai takarannya sendiri),
  - porsi tiap buah (dihitung dari berat yang diisi, mis. 2 kg mangga + 1 kg jeruk = 67% : 33%),
  - sisa isi tiap buah, serta berat total/isi/kulit tiap buah.
- **Disepakati dengan Revi:** tidak ada parameter porsi di request; berat sudah mewakili porsi.
- **Alasan:** papan menu Sejuzz memiliki banyak menu kombinasi. Belum ada data menu kombinasi asli, jadi kombinasi dibuat bebas dari data buah asli (tanpa menu dummy).
- **Kode frontend:** `src/pages/Kombinasi.jsx`, `src/utils/hitung.js` (`hitungKombinasi`), `src/components/Hasil.jsx` (`HasilKombinasi`)
- **Endpoint:** `POST /api/v1/calculate-combination` `{ fruitA_id, amountA, unitA, fruitB_id, amountB, unitB, cupSize }` → `{ totalCups, detailA, detailB }`
- **Database:** tidak perlu tabel menu kombinasi.

### 2. Target Cup → Kebutuhan Buah
- **Sebelumnya:** belum ada.
- **Sekarang:** di halaman *Hitung Jus → Buah Satuan* ada mode **"Target Cup → Buah"**. Owner mengisi target jumlah cup, lalu web menampilkan berapa kg buah utuh yang perlu disiapkan (dan perkiraan jumlah buahnya).
- **Rumus:** berat utuh = (target cup × takaran per cup) ÷ (yield × (1 − kehilangan produksi))
- **Alasan:** kebalikan dari estimasi biasa, memakai data yang sama (yield & berat rata-rata dari dataset DS). Berguna saat owner berbelanja buah.
- **Contoh:** 50 cup semangka Large (300 g, yield 51,1%) → 50 × 300 ÷ 0,511 ≈ **29,4 kg** semangka.
- **Kode frontend:** `src/pages/SatuBuah.jsx`, `src/components/Hasil.jsx` (`HasilKebutuhan`), `src/utils/hitung.js` (`hitungKebutuhan`)
- **Endpoint:** `POST /api/v1/calculate-target` `{ fruitId, targetCups, cupSize }` → `{ beratKgDibutuhkan, estimasiJumlahBuah }`

### 3. Kehilangan produksi (%)
- **Sebelumnya:** belum ada.
- **Sekarang:** di halaman *Takaran* ada pengaturan **persen daging buah yang tertinggal di blender/saringan** (0–50%). Nilai ini ikut mengurangi jumlah cup di semua perhitungan (Satu Buah, Kombinasi, Target Cup).
- **Alasan:** faktor susut (dataset DS) hanya mencakup kulit/biji; sisa di blender/saringan dicatat terpisah supaya estimasi lebih realistis. Default 0% → hasil sama dengan data DS.
- **Kode frontend:** `src/components/KartuKehilangan.jsx`, `src/utils/hitung.js`
- **Endpoint:** disimpan per buah di kolom `kehilangan_produksi_persen` (`PUT /api/v1/fruits/:id`) dan dikirim di body `POST /api/v1/calculate`. Di web diatur sekali untuk semua buah.
- **Database:** perlu tabel `pengaturan` (kolom `kehilangan_persen`).

### 4. Riwayat perhitungan
- **Sebelumnya:** belum ada.
- **Sekarang:** setiap kali menekan *Hitung*, hasilnya tersimpan dan bisa dilihat di halaman **Riwayat** (filter: Satu Buah / Kombinasi / Target Cup, dan bisa dihapus).
- **Alasan:** dibutuhkan untuk halaman Insight dan untuk grafik perbandingan estimasi vs produksi sebenarnya (fitur tambahan Aria, kolom `cup_nyata`).
- **Kode frontend:** `src/pages/Riwayat.jsx`
- **Endpoint:** `GET /api/v1/history` (hapus riwayat belum ada di backend, jadi tombol hapus disembunyikan)
- **Database:** tabel `riwayat_perhitungan` (sudah dibuat), perlu tambahan kolom `jenis` dan `tipe_input` (lihat no. 10).

### 5. Halaman Insight
- **Sebelumnya:** "laporan" termasuk daftar **yang tidak dikerjakan**.
- **Sekarang:** halaman **Insight** berisi ringkasan sederhana:
  - buah paling sering dihitung (dari riwayat),
  - buah dengan cup **terbanyak & tersedikit per kg**,
  - buah dengan cup **terbanyak & tersedikit per buah**,
  - grafik cup per kg untuk semua buah (bisa dipilih ukuran Small/Large).
- **Alasan:** membantu owner melihat buah mana yang paling hemat. Ini **bukan laporan lengkap** (tidak ada laporan penjualan, keuangan, atau stok).
- **Kode frontend:** `src/pages/Insight.jsx`, `src/utils/hitung.js` (`hitungInsight`)
- **Endpoint:** tidak perlu endpoint khusus; dihitung di frontend dari `GET /api/v1/fruits` + `GET /api/v1/history`

### 6. Rincian berat isi & kulit dipisah
- **Sebelumnya:** di Project Plan sudah ada "rincian berat kulit dan isi buah".
- **Sekarang:** tampilannya diperjelas menjadi tiga kotak terpisah: **Berat total**, **Berat isi (daging buah)**, dan **Berat kulit & biji**, masing-masing dengan persentasenya.
- **Kode frontend:** `src/components/Hasil.jsx` (`RincianBerat`)

### 7. Chatbot AI · ✅ Tersambung
- **Sebelumnya:** belum ada.
- **Sekarang:** tombol **"Tanya AI"** di kanan bawah (semua halaman, tanpa login) untuk tanya-jawab soal estimasi cup, kebutuhan buah, dan takaran. Owner bisa melihat riwayat percakapan di **Riwayat → Chat AI**. Hasil kalkulator juga menampilkan **Catatan AI** (`aiInsight`) dan label kalau dihitung dengan rumus cadangan (`dihitungOleh: Local_Fallback`).
- **Alur:** Frontend → `POST /api/v1/chat` (backend Revi) → layanan AI. Frontend **tidak** memanggil layanan AI langsung (sesuai checklist; API key tetap di server).
- **Endpoint:** `POST /api/v1/chat` `{ message }` → `{ reply, intent_source }`; `GET /api/v1/chat/history`.
- **Database:** tabel `riwayat_chat`.
- **Kode frontend:** `src/components/Chatbot.jsx`, `src/pages/Riwayat.jsx` (`RiwayatChat`), `src/components/Hasil.jsx` (`CatatanAI`)

### 7b. Ulasan Pelanggan (analisis sentimen) & Panduan FAQ · ✅ Tersambung
- **Ulasan Pelanggan:** di Beranda (di bawah Cara Pakai) tampil 6 ulasan terbaru (2 baris) + tombol *Selengkapnya* ke halaman `/ulasan` (rekap positif/negatif, filter, formulir). Setiap ulasan dianalisis AI lewat backend: `POST /api/v1/sentimen` `{ teks }` → `{ sentimen, skor, yakin, peringatan }`. Kalau `yakin: false` tampil label **"Perlu Dicek"**.
- **Batasan:** backend belum menyimpan ulasan (belum ada tabel & `GET`). Sementara ulasan disimpan di browser perangkat pengirim. Rekap ulasan untuk owner = pengembangan lanjutan (butuh tabel `ulasan` + `GET /api/v1/sentimen`).
- **Panduan (FAQ):** tab "Panduan (FAQ)" di tombol Tanya AI + link "Bantuan / FAQ" di footer: `POST /api/v1/ai/faq` `{ message }` → `answer` (RAG dari panduan aplikasi, sumber ditampilkan).
- **Akses:** bebas, tanpa login.
- **Kode frontend:** `src/components/Ulasan.jsx`, `src/pages/Ulasan.jsx`, `src/pages/Dashboard.jsx` (`UlasanPelanggan`), `src/components/Chatbot.jsx`

### 8. Model ML tambahan · 📝 Belum diputuskan (opsional)
- **Sebelumnya:** "model machine learning" termasuk daftar **yang tidak dikerjakan** (data historis belum ada).
- **Usulan:**
  - **Tim AI:** model sentimen ulasan pelanggan (positif/negatif). Hasilnya tampil di halaman Insight.
  - **Tim DS:** model prediksi yield (bagian buah terpakai) dari berat dan kondisi buah memakai data timbang. Hasilnya dipakai kalkulator, dan grafik estimasi vs cup nyata tampil di Insight.
- **Alasan:** checklist opsional AI & DS. Data timbang buah sekarang sudah tersedia.

---

## B. Perubahan pengguna & akses

### 9. Login khusus owner untuk pengaturan; kalkulator bebas dipakai
- **Sebelumnya (Project Plan):** aplikasi dipakai **owner dan karyawan operasional**, tanpa login.
- **Sekarang (disepakati dengan Revi):**

| Halaman | Akses |
|---|---|
| Beranda | Bebas (tanpa login) |
| **Hitung Jus** (buah satuan & kombinasi, target cup) | **Bebas** — karyawan langsung pakai tanpa login |
| Chatbot (nanti) | Bebas |
| Takaran (+ kehilangan produksi) | **Wajib login owner** |
| Riwayat | **Wajib login owner** |
| Insight | **Wajib login owner** (memakai data riwayat) |

  - Menu yang wajib login diberi ikon gembok. Kalau diklik tanpa login, muncul **popup Masuk** (email → password, ada "Ingat saya"), lalu kembali ke halaman yang tadi dibuka.
  - Tidak ada halaman daftar (akun owner dibuat langsung di database).
  - Kalau token kedaluwarsa (backend membalas 401), owner otomatis keluar dan diminta masuk lagi.
- **Alasan:** karyawan tetap bisa menghitung dengan cepat seperti di Project Plan, sementara pengaturan takaran dan data riwayat hanya bisa diubah/dilihat owner.
- **Kode frontend:** `src/App.jsx` (`publik: true` untuk Beranda & Hitung Jus, `WajibLogin`), `src/components/ModalMasuk.jsx`, `src/components/AuthProvider.jsx`, `src/utils/adapter.js` (`dariBackendLogin`), `src/pages/Dashboard.jsx`, `src/pages/Hitung.jsx`
- **Endpoint:**
  - `POST /api/v1/login` `{ email, password }` → `{ token, user }`; token dikirim di header `Authorization: Bearer <token>`.
  - **Tanpa token:** `GET /fruits`, `POST /calculate`, `POST /calculate-target`, `POST /calculate-combination`, `POST /chat`.
  - **Wajib token owner:** `GET /history`, `GET /chat/history`, `PUT /fruits/:id`.
  - Catatan: hitungan karyawan tetap boleh disimpan ke `riwayat_perhitungan` oleh backend, supaya owner bisa melihatnya.
- **Database:** perlu tabel `users` (nama, email unik, password hash bcrypt, peran).

---

## C. Perubahan teknis

### 10. Struktur database
- **Sebelumnya (Project Plan):** "Data takaran disimpan dalam **satu tabel**".
- **Sekarang / dibutuhkan:**

| Tabel | Status | Isi |
|---|---|---|
| `takaran_buah` | ✅ dibuat | nama buah, gram per cup small/large, faktor susut, berat rata-rata, jumlah sampel, sumber data/takaran |
| `riwayat_perhitungan` | ✅ dibuat | buah, berat, ukuran cup, estimasi cup, sisa isi, `cup_nyata` |
| `riwayat_chat` | ✅ dibuat | pesan user, jawaban AI |
| `pengaturan` | ⏳ perlu dibuat | `kehilangan_persen` (untuk no. 3) |
| `users` | ⏳ perlu dibuat | nama, email, password (hash), peran (untuk no. 9) |

- **Penyesuaian yang disarankan:**
  - `riwayat_perhitungan`: tambah kolom `jenis` (satu/kombinasi/target), `tipe_input` (berat/jumlah), serta takaran & faktor susut yang dipakai saat itu.
  - Baris **"Kombinasi"** di `takaran_buah` tidak diperlukan (kombinasi dihitung dari 2 buah + porsi).
  - Tambah bahan yang ada di menu tapi belum ada di tabel: **Bayam, Timun, Lemon**.
  - Konfirmasi ke tim DS: **yield = 1 − faktor_susut**, dan apakah takaran semua buah memang 200 g / 250 g.

### 11. Teknologi & desain antarmuka
Tidak mengubah cakupan, hanya detail implementasi:
- **Frontend:** React + Vite (sesuai rencana), ditambah React Router, Tailwind CSS, Axios, ESLint.
- **Mode lokal** (`VITE_USE_MOCK=true`, `src/utils/mockData.js`, `mockServer.js`): tanpa backend, memakai data buah yang sama persis dengan tabel backend. **Mode backend** (`VITE_USE_MOCK=false`): memanggil API Express. Nama kolom database diterjemahkan di `src/utils/adapter.js`.
- **Desain:** tema kayu (senada dengan suasana kafe jus), foto buah asli (sebagian dari banner Sejuzz, sebagian dari dataset Fruits-360, CC BY-SA 4.0), font Fredoka & Plus Jakarta Sans, responsif (menu atas di desktop, menu bawah di HP).
- **Data yang dipakai (tanpa data dummy):** 18 buah dari tabel `takaran_buah` backend = hasil olah dataset DS `data_buah_gabungan.csv` (rendemen = 1 − faktor_susut = rata-rata yield, berat rata-rata, 100 sampel per buah; sampel berlabel **simulasi** oleh tim DS). Mix Berry = asumsi tim. Takaran 200/300 g = nilai awal backend (`data_contoh`), diubah owner di halaman Takaran. Pakcoy ada di dataset tapi tidak di tabel backend.
- **Konten Beranda tanpa data karangan:** testimoni hanya tampil kalau sudah ada ulasan asli (`src/utils/kontenBeranda.js`); info kontak Sejuzz di footer diisi dari file yang sama.

---

## D. Perubahan pembagian tugas

### 12. Tim Full-Stack
| | Project Plan | Sebenarnya |
|---|---|---|
| Nabilla | Backend & database | **Frontend (antarmuka)** |
| Revi | Antarmuka | **Backend & database** |

Bagian *Daftar penanggung jawab* di Project Plan perlu diperbarui supaya sesuai dengan riwayat commit di GitHub.

---

## E. Yang perlu diputuskan kelompok
1. ~~**Akses karyawan** (no. 9)~~ → **sudah diputuskan:** kalkulator tanpa login, pengaturan khusus owner.
2. **Chatbot** (no. 7): jadi dikerjakan? Kontrak API dengan tim AI.
3. **Model ML tambahan** (no. 8): sentimen (AI), prediksi yield (DS), atau tidak keduanya?
4. **Data final dari DS**: yield dan takaran setiap buah, serta daftar menu kombinasi asli Sejuzz.

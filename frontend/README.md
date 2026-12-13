# Sejuzz – Frontend Kalkulator Estimasi Cup Jus

Frontend capstone **A26-CS002** (Asah 2026) untuk UMKM **Sejuzz**.
Use case: *Sistem Estimasi Hasil Produksi Jus Berdasarkan Berat Buah*.

Owner dan karyawan Sejuzz memasukkan berat atau jumlah buah. Aplikasi lalu menghitung berapa cup jus yang bisa dibuat, berapa berat isi dan kulit, dan berapa sisa buahnya. Owner bisa mengatur takaran per cup, lalu melihat riwayat dan insight buah.

**Teknologi:** React 19 + **Vite** · React Router · **Tailwind CSS** · **Axios** · ESLint

**Web:** https://sejuzz-frontend.vercel.app · **Mockup Figma:** [Mockup Sejuzz](https://www.figma.com/proto/HrtjOyJtRzDJcYRtZ27fCF/Mockup-Sejuzz?node-id=0-1&t=zui0l8I9kI8aqMmv-1)

---

## Fitur & hak akses

| Halaman | URL | Akses | Fungsi |
|---|---|---|---|
| Beranda | `/` | Bebas | Pilihan buah (bergerak ke samping), buah paling hemat & boros per kg, cara pakai, info Sejuzz |
| **Hitung Jus** | `/hitung` | **Bebas** (karyawan tanpa login) | **Buah Satuan:** buah → cup, atau target cup → kebutuhan buah. **Buah Kombinasi:** Buah A + Buah B → total cup (cup A + cup B), porsi dari berat, sisa tiap buah. Setiap hasil menampilkan **Catatan AI** dari backend |
| **Chatbot AI** | tombol "Tanya AI" (kanan bawah) | **Bebas** | Tanya jawab soal estimasi cup, kebutuhan buah, takaran. Dikirim ke backend, bukan langsung ke layanan AI |
| **Ulasan Pelanggan** | Beranda (6 terbaru) + `/ulasan` | **Bebas** | Pelanggan menulis ulasan → AI menganalisis sentimen (😊 Positif / 😞 Negatif, label **Perlu Dicek** kalau AI kurang yakin). Halaman `/ulasan`: rekap, filter, semua ulasan |
| **Pertanyaan Umum (FAQ)** | Beranda, di bawah Ulasan + link "Bantuan / FAQ" di footer | **Bebas** | Pilih atau tulis pertanyaan cara pakai, dijawab AI dari panduan (RAG) |
| **Dasbor Sejuzz** | Beranda, paling bawah | **Bebas** | Dasbor Streamlit tim Data Science (`https://sejuzz-dashboard.streamlit.app/`) ditanam lewat iframe |
| Takaran | `/takaran` | Owner | Ubah gram daging buah per cup (Small/Large) dan % kehilangan produksi |
| Riwayat | `/riwayat` | Owner | Semua hitungan (filter satuan/kombinasi/target), isi **hasil asli (cup nyata)** per baris + ringkasan ketepatan estimasi, tab **Chat AI** |
| Insight | `/insight` | Owner | Buah paling sering dihitung, cup per kg & per buah, **tabel data buah dari tim Data Science** |

Halaman yang wajib login ditandai ikon gembok. Kalau dibuka tanpa login, muncul **popup Masuk**. Setelah masuk, pengguna otomatis kembali ke halaman tujuan.

## Rumus

Rumus diambil dari kalkulator tim Data Science.

```
bagian terpakai (rendemen) = 1 − faktor_susut
isi layak (g)  = berat buah (g) × rendemen × (1 − kehilangan produksi)
jumlah cup     = ⌊ isi layak ÷ takaran per cup ⌋
sisa isi (g)   = isi layak − jumlah cup × takaran

Kombinasi : total cup = cup Buah A + cup Buah B   (tiap buah memakai takarannya sendiri)
            porsi % = berat buah ÷ berat kedua buah (hanya ditampilkan)
Target cup: berat buah dibutuhkan = target × takaran ÷ (rendemen × (1 − kehilangan))
Insight   : cup per kg = 1000 × rendemen ÷ takaran
```

## Sumber data

| Data | Sumber |
|---|---|
| Bagian terpakai (rendemen) & berat rata-rata 18 buah | Tabel `takaran_buah` di backend. Isinya dihitung dari dataset tim DS `data_buah_gabungan.csv` (100 sampel per buah). Sampel di dataset ini berlabel **simulasi** oleh tim DS. |
| Mix Berry | Asumsi tim (belum ada sampel) |
| Takaran 200 g / 300 g per cup | Nilai awal dari backend (`sumber_takaran = data_contoh`). Owner mengubahnya di halaman **Takaran**. |
| Foto buah (`public/buah/`) | Dipotong dari banner Sejuzz. Semangka, Nanas, Kelapa, dan Terong Belanda dari [Fruits-360](https://github.com/Horea94/Fruit-Images-Dataset) (Mihai Oltean, CC BY-SA 4.0). |
| Font | Fredoka & Plus Jakarta Sans lewat `@fontsource` (SIL Open Font License) |

Asal setiap angka juga ditampilkan di aplikasi: label di halaman Takaran, dan tabel "Data Buah dari Tim Data Science" di halaman Insight.

## Screenshot

| Beranda | Hitung Jus – Kombinasi |
|---|---|
| ![Beranda](public/screenshots/beranda.webp) | ![Kombinasi](public/screenshots/hitung-kombinasi.webp) |

| Takaran (owner) | Insight (owner) |
|---|---|
| ![Takaran](public/screenshots/takaran.webp) | ![Insight](public/screenshots/insight.webp) |

| Popup Masuk | Tampilan HP |
|---|---|
| ![Masuk](public/screenshots/masuk.webp) | <img src="public/screenshots/hp.webp" width="240" alt="Tampilan HP"> |

---

## Mockup (Figma)

Mockup UI Sejuzz bisa dilihat di Figma: **[Mockup Sejuzz](https://www.figma.com/proto/HrtjOyJtRzDJcYRtZ27fCF/Mockup-Sejuzz?node-id=0-1&t=zui0l8I9kI8aqMmv-1)**

Isinya 16 frame:
- **Style Guide**: warna, tipografi (Fredoka + Plus Jakarta Sans), dan komponen UI
- **Desktop (1280 px)**: Beranda, Hitung Buah Satuan, Buah Kombinasi, Target Cup, Modal Masuk, Takaran, Riwayat, Insight, Ulasan, Chatbot
- **HP (390 px)**: Beranda, Hitung & Hasil, Chatbot, Riwayat, Masuk

---

## Menjalankan

Butuh **Node.js 20+**.

```bash
npm install
cp .env.example .env     # sekali saja, lalu sesuaikan isinya
npm run dev              # buka http://localhost:5173
npm run lint             # cek kode
npm run build            # hasil siap deploy di folder dist/
```

### Dua mode (`.env`)

| `VITE_USE_MOCK` | Mode | Dipakai untuk |
|---|---|---|
| `false` (default) | **Backend** | Memanggil API Express (Revi) di `VITE_API_BASE`. Ini mode untuk aplikasi asli. Jalankan backend dulu (`localhost:5000`). |
| `true` | **Lokal** | Tanpa backend, misalnya untuk demo offline. Data buah sama persis dengan database, dan hitungan dilakukan di browser. Chatbot tidak tersedia. Akun uji: `owner@sejuzz.com` / `sejuzz123` |

```env
VITE_API_BASE="https://sejuzz-capstone.onrender.com"   # tanpa /api/v1
VITE_USE_MOCK=false
```

## Kontrak API (backend Revi)

Semua endpoint ada di `src/utils/api.js`. Nama kolom backend diterjemahkan ke bentuk frontend di `src/utils/adapter.js`. Semua respons berbentuk `{ "status": "success", "data": ... }`.

| Method & URL | Token | Body → `data` |
|---|---|---|
| `POST /api/v1/login` | – | `{ email, password }` → `{ token, user }` |
| `GET /api/v1/fruits` | – | → `[{ id, nama_buah, faktor_susut, gram_per_cup_small, gram_per_cup_large, berat_rata_per_buah_gram, kehilangan_produksi_persen, … }]` |
| `POST /api/v1/calculate` | – | `{ fruitId, amount, unit: 'kg'\|'buah', cupSize: 'small'\|'large', kehilangan_produksi_persen }` → `{ estimatedCups, rentang: { cup_min, cup_max }, aiInsight, dihitungOleh }` |
| `POST /api/v1/calculate-target` | – | `{ fruitId, targetCups, cupSize }` → `{ beratKgDibutuhkan, estimasiJumlahBuah }` |
| `POST /api/v1/calculate-combination` | – | `{ fruitA_id, amountA, unitA, fruitB_id, amountB, unitB, cupSize }` → `{ totalCups, detailA: { cups }, detailB: { cups } }` |
| `POST /api/v1/chat` | – | `{ message }` → `{ reply, intent_source }` |
| `POST /api/v1/sentimen` | – | `{ teks }` → `{ teks, sentimen: 'positif'\|'negatif', skor, yakin, peringatan }` |
| `POST /api/v1/ai/faq` | – | `{ message }` → `{ status: 'answered', answer, rag: { sumber, skor } }` |
| `GET /api/v1/chat/history` | owner | → baris `riwayat_chat` (`user_message, ai_response, created_at`) |
| `GET /api/v1/history` | owner | → baris `riwayat_perhitungan` (dengan `nama_buah`) |
| `PATCH /api/v1/history/:id` | owner | `{ cup_nyata }`: hasil produksi asli, dipakai tim DS untuk menghitung akurasi |
| `GET /api/v1/sentimen` | – | → daftar semua ulasan (`teks, sentimen, skor, yakin, created_at`) |
| `PUT /api/v1/fruits/:id` | owner | `{ gram_per_cup_small, gram_per_cup_large }` atau `{ kehilangan_produksi_persen }` |

- Token dikirim di header `Authorization: Bearer <token>`. Kalau backend membalas **401**, owner otomatis keluar dan diminta masuk lagi.
- Jumlah cup selalu diambil dari backend. Rincian berat isi, kulit, dan sisa dihitung dari data buah supaya hasilnya lebih lengkap.
- Pesan error dibaca dari `{ "message": "..." }` atau `{ "error": "..." }`. Kalau server mati, timeout, atau kuota AI habis (429), pengguna mendapat pesan yang jelas.
- Insight dihitung di frontend dari `/fruits` dan `/history`.
- Ulasan disimpan di database backend dan diambil lewat `GET /api/v1/sentimen`. Teks yang tidak bisa dianalisis (mis. hanya emoji) dibalas **422** dan pesannya ditampilkan di formulir.
- Riwayat: setiap baris punya tombol **Isi Hasil Asli** (`PATCH /history/:id`), plus ringkasan *rata-rata selisih* dan *ketepatan estimasi*.
- Kehilangan produksi disimpan per buah di database. Di web, owner mengaturnya sekali untuk semua buah.

## Struktur folder

```
src/
├── App.jsx                 # daftar halaman, hak akses (publik / wajib login), layout
├── pages/                  # Dashboard (Beranda), Hitung, SatuBuah, Kombinasi, Takaran, Riwayat, Insight, Masuk
├── components/             # Navbar, MenuBawah, Footer, ModalMasuk, Chatbot, Hasil, InputBuah, Toast, ...
└── utils/
    ├── api.js              # semua panggilan Axios ke backend (endpoint Revi)
    ├── adapter.js          # kolom database ↔ bentuk data frontend
    ├── hitung.js           # rumus estimasi (dipakai mode lokal & insight)
    ├── mockServer.js       # mode lokal
    ├── mockData.js         # data buah mode lokal (= isi tabel backend)
    └── kontenBeranda.js    # testimoni & info kontak Sejuzz (isi dengan data asli)
```

## Deploy (Vercel, gratis)

1. Push folder ini ke GitHub.
2. Buka [vercel.com](https://vercel.com), klik **Add New → Project**, lalu pilih repo ini. Kalau repo berisi frontend dan backend, set **Root Directory** ke `frontend`.
3. Framework: **Vite**. Build command: `npm run build`. Output: `dist`.
4. Di **Environment Variables**, isi `VITE_API_BASE` = `https://sejuzz-capstone.onrender.com` (tanpa `/api/v1`) dan `VITE_USE_MOCK` = `false`.
5. Klik **Deploy**.

`vercel.json` sudah mengatur supaya halaman seperti `/hitung` tidak error 404 saat di-refresh. Jangan lupa minta backend mengizinkan (CORS) domain Vercel-nya.

## Git

```bash
git init
git add .
git commit -m "feat: frontend Sejuzz"
git branch -M main
git remote add origin https://github.com/<akun>/<repo>.git
git push -u origin main
```

`.gitignore` sudah mengecualikan `node_modules/`, `dist/`, dan `.env`.

## Checklist Full-Stack (bagian frontend)

| Checklist | Bukti di frontend |
|---|---|
| Satu masalah UMKM yang jelas | Estimasi cup jus Sejuzz dari berat/jumlah buah |
| Minimal 2 fitur utama | Hitung buah satuan, buah kombinasi, target cup → buah, takaran, riwayat, insight |
| Hasil sesuai input | Rumus DS di `utils/hitung.js`; contoh: 6 kg semangka → 10 cup Large |
| Tanda berhasil / gagal / diproses | Spinner "Menghitung…", toast berhasil, pesan error merah + tombol "Coba lagi", validasi tiap input |
| Mudah dipakai, ada panduan | Bagian **Cara Pakai** di Beranda, keterangan di tiap halaman, contoh isian, pesan error yang jelas |
| Bisa diakses online & di HP | Responsif (menu bawah di HP). Deploy: lihat bagian Deploy |
| Front-end & back-end terpisah, terhubung lewat networking call | Frontend berdiri sendiri dan memanggil API Express Revi lewat `VITE_API_BASE` (default `VITE_USE_MOCK=false`) |
| Module bundler | Vite |
| CSS framework & UI modern | Tailwind CSS |
| Networking call pakai Axios | `src/utils/api.js` |
| Gen AI lewat backend | Chatbot & Catatan AI dipanggil lewat `POST /api/v1/chat` dan `/calculate`, frontend tidak memegang API key AI |
| Riwayat Gen AI di database | Owner bisa melihatnya di Riwayat → tab **Chat AI** (`GET /api/v1/chat/history`) |
| Hasil tim DS tampil di fitur relevan | Rendemen & berat rata-rata dari dataset DS dipakai semua hitungan, dan ditampilkan di Insight ("Data Buah dari Tim Data Science") serta Beranda |
| Menangani kegagalan dengan pesan jelas | `pesanError()`: server mati, timeout, kuota AI (429), 4xx/5xx, sesi habis. Hasil yang dihitung rumus cadangan diberi label "dihitung dengan rumus cadangan" |
| Antarmuka responsif dengan keputusan desain jelas | Tema kayu senada kafe Sejuzz, foto buah asli, font Fredoka + Plus Jakarta Sans. Mockup & style guide: [Figma](https://www.figma.com/proto/HrtjOyJtRzDJcYRtZ27fCF/Mockup-Sejuzz?node-id=0-1&t=zui0l8I9kI8aqMmv-1) |
| Riwayat kode di Git/GitHub | Lihat bagian Git |
| Deploy ke layanan gratis | Lihat bagian Deploy (Vercel) |

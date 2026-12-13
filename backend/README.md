# Sejuzz Backend API (A26-CS002)

Backend API untuk aplikasi **Sejuzz** (Sistem Estimasi Hasil Produksi Jus Berdasarkan Berat Buah). Proyek ini dikembangkan untuk membantu pelaku UMKM (Sejuzz) dalam mengestimasi jumlah cup jus yang dapat dihasilkan dari berat buah tertentu, menggunakan integrasi kecerdasan buatan (Gen AI) dan analisis data.

## 🌐 Link Aplikasi (Production)

- **Base URL API:** `https://sejuzz-capstone.onrender.com/api/v1/fruits`
- **Frontend (Aplikasi Web):** [https://sejuzz-frontend.vercel.app](https://sejuzz-frontend.vercel.app)

---

## 📖 Section 1: Ringkasan Pekerjaan & Pencapaian

### A. Fitur Utama yang Dikerjakan

1. **Kalkulator Estimasi Cup:** Menghitung estimasi cup berdasarkan berat (kg) atau jumlah buah, dengan pilihan ukuran cup (small/large).
2. **Kalkulator Target Cup:** Menghitung berapa kg/buah yang dibutuhkan untuk mencapai target cup tertentu.
3. **Kalkulator Kombinasi:** Menghitung estimasi cup dari campuran 2 jenis buah.
4. **Pengaturan Takaran (Owner):** Owner dapat mengubah takaran per cup melalui halaman Pengaturan (diproteksi dengan Login JWT).
5. **Gen AI Insight:** Memberikan penjelasan otomatis dari AI berdasarkan hasil perhitungan.
6. **Chatbot AI:** Asisten virtual untuk menjawab pertanyaan seputar estimasi, takaran, dan susut buah.
7. **Analisis Sentimen:** Menganalisis ulasan pelanggan (positif/negatif) menggunakan model AI.
8. **FAQ (RAG):** Tanya jawab panduan aplikasi menggunakan teknologi RAG (Retrieval-Augmented Generation).
9. **Riwayat & Akurasi:** Menyimpan log perhitungan dan menyediakan data perbandingan estimasi vs hasil nyata untuk Tim DS.
10. **Rentang Estimasi:** Menampilkan kisaran wajar jumlah cup (`cup_min` dan `cup_max`) berdasarkan sebaran data Tim DS. Ini memberikan ekspektasi realistis kepada UMKM.
11. **Kehilangan Produksi (Opsional):** Fitur untuk memperhitungkan sisa daging buah yang tertinggal di blender/saringan, sehingga estimasi lebih akurat.
12. **Peringatan Sentimen:** Menampilkan status "Perlu Dicek" jika AI kurang yakin dengan hasil analisis sentimen.

### B. Tech Stack yang Digunakan

- **Runtime:** Node.js (v22)
- **Framework:** Express.js
- **Database:** PostgreSQL (Neon.tech - Cloud)
- **ORM:** Prisma 7
- **Authentication:** JWT (JSON Web Token) & Bcrypt
- **Validation:** Joi
- **HTTP Client:** Axios (untuk komunikasi ke layanan AI)
- **Deployment:** Railway

### C. Pemenuhan Checklist Asah 2026 (Main Quest)

| Checklist                          | Status | Bukti / Implementasi                                                                                                               |
| :--------------------------------- | :----: | :--------------------------------------------------------------------------------------------------------------------------------- |
| Masalah UMKM jelas & spesifik      |   ✅   | Estimasi cup jus untuk Owner/Karyawan Sejuzz.                                                                                      |
| Minimal 2 fitur utama              |   ✅   | Kalkulator & Pengaturan Takaran (plus 10 fitur tambahan).                                                                          |
| Hasil sesuai input                 |   ✅   | Rumus normal, target, dan kombinasi sudah teruji akurat.                                                                           |
| Tanda sukses/gagal/proses          |   ✅   | Response HTTP 200, 400, 401, 404, 422, 503 yang jelas.                                                                             |
| Mudah digunakan                    |   ✅   | UI/UX dirancang oleh tim Frontend.                                                                                                 |
| Akses publik via browser/HP        |   ✅   | Frontend di Vercel, Backend di Railway.                                                                                            |
| FE & BE terpisah (Decoupled)       |   ✅   | Frontend (React) dan Backend (Express) terpisah.                                                                                   |
| FE pakai module bundler            |   ✅   | Vite (di sisi Frontend).                                                                                                           |
| BE pakai Express + URL konvensi    |   ✅   | Menggunakan `/api/v1/...` di semua endpoint.                                                                                       |
| Antarmuka pakai CSS Framework      |   ✅   | Tailwind CSS (di sisi Frontend).                                                                                                   |
| Networking pakai Axios             |   ✅   | Backend menggunakan Axios untuk memanggil API Tim AI.                                                                              |
| Data tersimpan persisten           |   ✅   | PostgreSQL via Prisma.                                                                                                             |
| Layanan Gen AI diakses via Backend |   ✅   | Frontend memanggil Express, Express memanggil FastAPI.                                                                             |
| Hasil DS tampil di fitur relevan   |   ✅   | Data takaran digunakan di Kalkulator. Halaman **Riwayat** dan **Takaran** di Frontend menampilkan data ini secara visual.          |
| Riwayat Gen AI tersimpan di DB     |   ✅   | Tabel `riwayat_perhitungan` dan `riwayat_chat` otomatis terisi.                                                                    |
| Validasi Joi                       |   ✅   | Middleware `validate.js` dengan schema Joi.                                                                                        |
| Menangani kegagalan AI/DS          |   ✅   | Fallback lokal (`helperService.js`) jika AI mati.                                                                                  |
| Mockup sebelum pengembangan        |   ✅   | **[Figma Prototype - Sejuzz](https://www.figma.com/proto/HrtjOyJtRzDJcYRtZ27fCF/Mockup-Sejuzz?node-id=0-1&t=zui0l8I9kI8aqMmv-1)**. |
| Antarmuka responsif                |   ✅   | Dilakukan oleh tim Frontend.                                                                                                       |
| Git & GitHub                       |   ✅   | Repository: `revifbrnti/Sejuzz-Capstone`                                                                                           |
| Kontrak API disepakati             |   ✅   | File `API_CONTRACT.md` disepakati dengan Tim AI & DS.                                                                              |
| Deploy ke layanan gratis           |   ✅   | Neon (DB), Railway (Backend), Vercel (Frontend).                                                                                   |

---

## 🔄 Section 2: Perbedaan & Penyesuaian dari Project Plan

Selama proses pengembangan, ada beberapa penyesuaian yang dilakukan dari _Project Plan_ awal. Hal ini dilakukan untuk mengakomodasi kebutuhan _real-time_ dari UMKM, Tim AI, dan Tim DS, tanpa mengurangi kualitas MVP.

### A. Penambahan Fitur (Di Luar MVP Awal)

- **Project Plan Awal:** Hanya mencakup Kalkulator Estimasi Cup dan Pengaturan Takaran.
- **Realita:** Kami menambahkan **Target Cup**, **Kombinasi Buah**, **Analisis Sentimen**, **FAQ (RAG)**, **Rentang Estimasi**, dan **Kehilangan Produksi**.
- **Alasan:** Tim AI dan DS mengembangkan fitur tambahan ini selama proses berjalan. Kami mengintegrasikannya karena memberi nilai tambah besar bagi UMKM (dan memenuhi _Side Quest_ Asah 2026).

### B. Perubahan Alur Integrasi AI

- **Project Plan Awal:** Backend Express meminta modul perhitungan (FastAPI) menghitung berat kulit dan isi, jumlah cup, dan sisa buah.
- **Realita:** Backend Express mengirim `gram_per_cup` dan data takaran ke FastAPI. FastAPI mengembalikan hasil. Backend Express kemudian menghitung `skinWeight` (berat kulit) secara lokal menggunakan `faktor_susut` dari database untuk konsistensi.
- **Alasan:** Tim AI menggunakan pendekatan `Total - Isi` untuk berat kulit. Untuk menghindari kebingungan di Frontend (angka berbeda antara AI dan Fallback), kami menyamakannya dengan data dari Tim DS.

### C. Perubahan pada "Model AI"

- **Project Plan Awal:** _"Model AI: Tidak diperlukan, perhitungan memakai rumus dan data takaran."_
- **Realita:** Kami menggunakan **Gen AI (Gemini)** untuk fitur _Insight_, _Chatbot_, _Sentimen_, dan _FAQ_.
- **Alasan:** Ini adalah inisiatif Tim AI untuk menambahkan nilai tambah (sesuai _Side Quest_). Perhitungan inti tetap menggunakan rumus (tidak memakai ML), sehingga tidak melanggar batasan awal.

### D. Penyesuaian Database

- **Project Plan Awal:** Hanya tabel `takaran_buah` dan `riwayat_perhitungan`.
- **Realita:** Kami menambahkan tabel `users` (untuk Login Owner), `riwayat_chat` (untuk Chatbot), dan `ulasan_pelanggan` (untuk Sentimen). Kami juga menambahkan kolom `berat_rata_per_buah_gram`, `kehilangan_produksi_persen`, `tipe_input`, dan `nilai_input`.
- **Alasan:** Menyesuaikan dengan fitur baru dan kebutuhan data dari Tim DS.

### E. Penjelasan Fitur "Rentang Estimasi" dan "Kehilangan Produksi"

- **Rentang Estimasi:** Diusulkan oleh Tim AI dan DS karena data buah memiliki variasi alami. Nilai `cup_min` dan `cup_max` diambil dari persentil 10 (P10) dan persentil 90 (P90) dari sebaran data timbang. Ini membantu UMKM memahami bahwa hasil tidak selalu tepat satu angka.
- **Kehilangan Produksi:** Diusulkan oleh Frontend karena di lapangan, tidak semua daging buah masuk ke cup (sebagian tertinggal di blender). Fitur ini bersifat opsional dan default-nya 0%, sehingga tidak mengganggu perhitungan utama.

---

## 🛠️ Cara Menjalankan di Lokal

1. **Clone repository:**

   ```bash
   git clone https://github.com/revifbrnti/Sejuzz-Capstone.git
   cd Sejuzz-Capstone/backend
   ```

2. **Install dependensi:**

   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables:**
   Salin file `.env.example` menjadi `.env`, lalu isi nilainya:

   ```bash
   cp .env.example .env
   ```

   Sesuaikan `DATABASE_URL`, `JWT_SECRET`, `AI_SERVICE_URL`, dan `AI_API_KEY`.

4. **Sinkronisasi Database & Seeder:**

   ```bash
   npx prisma db push
   npm run seed
   ```

5. **Jalankan Server:**

   ```bash
   npm run dev
   ```

   Server akan berjalan di `http://localhost:5000`.

---

## 📚 Daftar Endpoint API

Semua endpoint diawali dengan `/api/v1`. Beberapa endpoint membutuhkan header `Authorization: Bearer <token>`.

| Kategori  | Method | Endpoint                 | Deskripsi                                    |
| :-------- | :----- | :----------------------- | :------------------------------------------- |
| Auth      | POST   | `/login`                 | Login Owner (mendapatkan Token JWT)          |
| Fruits    | GET    | `/fruits`                | Mengambil semua data buah & takaran          |
| Fruits    | PUT    | `/fruits/:id`            | Mengubah takaran (khusus Owner, butuh Token) |
| Kalkulasi | POST   | `/calculate`             | Hitung estimasi cup (normal)                 |
| Kalkulasi | POST   | `/calculate-target`      | Hitung berat buah dari target cup            |
| Kalkulasi | POST   | `/calculate-combination` | Hitung kombinasi 2 jenis buah                |
| Gen AI    | POST   | `/chat`                  | Chatbot AI Sejuzz                            |
| Gen AI    | POST   | `/sentimen`              | Analisis sentimen ulasan pelanggan           |
| Gen AI    | POST   | `/sentimen/batch`        | Analisis sentimen banyak ulasan              |
| Gen AI    | POST   | `/ai/faq`                | Tanya jawab panduan aplikasi (RAG)           |
| Riwayat   | GET    | `/history`               | Riwayat perhitungan (untuk FE & DS)          |
| Riwayat   | GET    | `/chat/history`          | Riwayat percakapan Chatbot                   |
| Riwayat   | PATCH  | `/history/:id`           | Input `cup_nyata` untuk evaluasi akurasi     |
| Riwayat   | GET    | `/accuracy`              | Data ringkasan akurasi estimasi              |

---

## 📁 Struktur Folder

```text
backend/
├── prisma/               # Skema database & seeder (data dari Tim DS)
├── src/
│   ├── config/           # Konfigurasi Database (Prisma)
│   ├── controllers/      # Logika utama (Auth, Kalkulasi, AI, Riwayat)
│   ├── middlewares/      # Auth JWT, Validasi Joi, Error Handler
│   ├── routes/           # Definisi URL endpoint
│   ├── services/         # Integrasi ke API Tim AI (FastAPI)
│   ├── utils/            # Helper & Custom Error
│   ├── validators/       # Skema validasi Joi
│   ├── app.js            # Setup Express
│   └── server.js         # Entry point
├── .env.example          # Template environment variables
├── package.json
└── README.md
```

---

## 🤝 Tim Pengembang (A26-CS002)

- **Full-Stack Developer:** Revi Febrianti, Nabilla Wulandari
- **Data Science:** Aria Budi Kusuma, Fadillah Dwi Cahyanti
- **AI Engineer:** I Nyoman Geraldo Minggus Augusta, Mayla Triana Ratu

Proyek ini dikembangkan sebagai bagian dari Capstone Project Program Asah 2026 (Dicoding x GoTo).

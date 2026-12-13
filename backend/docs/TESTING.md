# Laporan Pengujian Backend Sejuzz (A26-CS002)

Dokumen ini mencatat hasil pengujian API Backend untuk memastikan seluruh fitur berjalan sesuai dengan _Use Case_ dan _Project Plan_.

## Lingkungan Pengujian

- **URL Produksi:** `https://sejuzz-capstone-production.up.railway.app/api/v1`
- **Database:** PostgreSQL (Neon.tech)
- **Layanan AI:** FastAPI (Tim AI)

## Tabel Pengujian

| No  | Fitur yang Diuji         | Skenario Pengujian                                             | Hasil yang Diharapkan                                                     | Status   |
| :-- | :----------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------ | :------- |
| 1   | Kalkulator Normal        | `POST /calculate` input 5 kg Alpukat (Large)                   | Status 200, `estimatedCups` muncul, `aiInsight` terisi, `rentang` muncul. | ✅ Lulus |
| 2   | Kalkulator Normal (Buah) | `POST /calculate` input 2 buah Alpukat                         | Berat dikonversi otomatis ke kg, status 200.                              | ✅ Lulus |
| 3   | Kalkulator Target        | `POST /calculate-target` input 50 cup (Small)                  | Status 200, `beratKgDibutuhkan` dan `estimasiJumlahBuah` muncul.          | ✅ Lulus |
| 4   | Kalkulator Kombinasi     | `POST /calculate-combination` input 2 kg Alpukat + 1 kg Mangga | Status 200, `totalCups` gabungan dan detail per buah muncul.              | ✅ Lulus |
| 5   | **Rentang Estimasi**     | `POST /calculate` input 5 kg Alpukat (Large)                   | Response berisi field `rentang` dengan `cup_min` dan `cup_max`.           | ✅ Lulus |
| 6   | Kehilangan Produksi      | `POST /calculate` dengan `kehilangan_produksi_persen: 5`       | Jumlah cup lebih sedikit dibanding tanpa kehilangan produksi.             | ✅ Lulus |
| 7   | Validasi Joi (Error)     | `POST /calculate` input berat negatif (-5 kg)                  | Ditolak (400 Bad Request) dengan pesan error yang jelas.                  | ✅ Lulus |
| 8   | Validasi Joi (Error)     | `POST /calculate` tanpa mengisi field `amount`                 | Ditolak (400 Bad Request) dengan pesan field wajib.                       | ✅ Lulus |
| 9   | Login Owner (Auth)       | `POST /login` dengan email dan password yang benar             | Status 200, mendapatkan Token JWT.                                        | ✅ Lulus |
| 10  | Proteksi Endpoint        | `PUT /fruits/:id` tanpa menyertakan Token                      | Ditolak (401 Unauthorized).                                               | ✅ Lulus |
| 11  | Proteksi Endpoint        | `PUT /fruits/:id` dengan menyertakan Token yang valid          | Status 200, takaran berhasil diubah di database.                          | ✅ Lulus |
| 12  | Chatbot AI (Gen AI)      | `POST /chat` dengan pesan "5 kg alpukat berapa cup?"           | Status 200, `reply` dari AI muncul, `intent_source` terisi.               | ✅ Lulus |
| 13  | Chatbot History          | `GET /chat/history`                                            | Menampilkan riwayat percakapan user dengan AI.                            | ✅ Lulus |
| 14  | Analisis Sentimen        | `POST /sentimen` dengan teks "Jusnya segar banget"             | Status 200, `sentimen: positif`, `skor` muncul.                           | ✅ Lulus |
| 15  | Analisis Sentimen Batch  | `POST /sentimen/batch` dengan array teks                       | Status 200, ringkasan sentimen (positif/negatif) muncul.                  | ✅ Lulus |
| 16  | **FAQ AI**               | `POST /ai/faq` dengan pertanyaan panduan                       | **Status 200, `answer` dari AI (RAG) muncul (answered).**                 | ✅ Lulus |
| 17  | Riwayat Perhitungan      | `GET /history`                                                 | Menampilkan log perhitungan dengan detail buah (relasi).                  | ✅ Lulus |
| 18  | Akurasi (DS)             | `GET /accuracy`                                                | Menampilkan ringkasan total uji dan rata-rata selisih.                    | ✅ Lulus |
| 19  | CORS (Frontend)          | Mengakses API dari domain Vercel Frontend                      | Berhasil mengambil data tanpa error CORS di _browser console_.            | ✅ Lulus |

## Catatan Tambahan

- Pengujian fungsional (API) dilakukan menggunakan **PowerShell (Command Line)** di terminal, baik saat server berjalan di lokal (localhost) maupun setelah di-deploy ke Railway (production).
- Jika layanan AI eksternal _timeout_ atau gagal merespons, sistem backend akan otomatis beralih ke `Local_Fallback` menggunakan rumus standar (terbukti pada pengujian No. 1).
- Seluruh _endpoint_ yang membutuhkan autentikasi sudah diuji menggunakan Token JWT yang didapat dari hasil Login (Pengujian No. 9).
- Pengujian manual di browser juga dilakukan untuk memastikan integrasi CORS dengan Frontend Vercel berjalan lancar (Pengujian No. 19).
- **Known Issue:** Saat mengirim karakter non-standar (seperti emoji) ke endpoint Sentimen, server AI mengembalikan error. Namun, Backend sudah menanganinya dengan pesan error yang jelas.
- **Catatan RAG FAQ:** Fitur FAQ sempat mengembalikan `not_found` sebelum Tim AI memperbarui dokumen RAG. Setelah pembaruan, FAQ berhasil menjawab (`answered`).
- **Catatan Kehilangan Produksi:** Fitur ini diuji di lokal (bukan production) karena membutuhkan input dari UI. Hasilnya, `fleshWeight` dan `estimatedCups` berkurang sesuai persentase yang dimasukkan.

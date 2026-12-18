# Sejuzz Web

**Capstone Project Tim A26-CS002**  
**Program Asah - Led by Dicoding, Supported by GoTo**

Sejuzz Web merupakan website yang dikembangkan oleh Tim A26-CS002 sebagai bagian dari Capstone Project Program Asah, led by Dicoding, supported by GoTo. Website ini dibuat untuk membantu UMKM Sejuzz mengatasi permasalahan dalam melakukan perhitungan estimasi hasil produksi jus berdasarkan jenis dan berat buah yang digunakan.

Melalui Sejuzz Web, pengguna dapat menghitung estimasi hasil produksi, menentukan kebutuhan buah berdasarkan target jumlah cup, serta melakukan perhitungan menggunakan kombinasi beberapa jenis buah. Selain itu, website ini dilengkapi dengan dashboard analisis produksi dan layanan berbasis Artificial Intelligence (AI) untuk mendukung kebutuhan informasi dan operasional UMKM Sejuzz.

---

## 1. Anggota Tim

| No. | Nama                             | Track                   |
| --- | -------------------------------- | ----------------------- |
| 1   | Nabilla Wulandari                | AI Full Stack Developer |
| 2   | Revi Febrianti                   | AI Full Stack Developer |
| 3   | Aria Budi Kusuma                 | Data Science Specialist |
| 4   | Fadillah Dwi Cahyanti            | Data Science Specialist |
| 5   | I Nyoman Geraldo Minggus Augusta | Next-Gen AI Engineer    |
| 6   | Mayla Triana Ratu                | Next-Gen AI Engineer    |

## 2. Fitur dan Komponen Sistem

Sejuzz Web dikembangkan melalui empat komponen utama yang memiliki tanggung jawab berbeda, tetapi saling mendukung dalam membangun sistem secara terintegrasi.

### 2.1. Frontend

Frontend merupakan bagian yang berinteraksi langsung dengan pengguna. Komponen ini menyediakan antarmuka website untuk mengakses fitur-fitur Sejuzz Web.

Fitur yang dikembangkan meliputi:

- **Perhitungan Hasil Produksi:** Menghitung estimasi hasil produksi berdasarkan jenis dan berat buah.
- **Perhitungan Target Cup:** Menghitung kebutuhan buah untuk mencapai target jumlah cup tertentu.
- **Perhitungan Kombinasi Buah:** Menghitung estimasi hasil produksi menggunakan kombinasi beberapa jenis buah.
- **Pengelolaan Data Buah:** Menyediakan fitur untuk mengelola dan memperbarui data buah.
- **Riwayat Perhitungan:** Menampilkan hasil perhitungan yang telah dilakukan pengguna.
- **Integrasi AI Chatbot:** Menyediakan akses ke layanan percakapan berbasis AI.

### 2.2. Backend

Backend bertanggung jawab menangani proses bisnis, menyediakan API, mengelola autentikasi, dan menghubungkan frontend dengan database serta layanan AI.

Fitur dan tanggung jawabnya meliputi:

- Menyediakan API untuk perhitungan hasil produksi.
- Menangani perhitungan berdasarkan target jumlah cup dan kombinasi buah.
- Mengelola autentikasi dan otorisasi pengguna.
- Mengelola data buah dan parameter perhitungan.
- Menyimpan riwayat hasil perhitungan ke database.
- Mengelola riwayat percakapan layanan AI.
- Mengintegrasikan layanan AI dengan aplikasi utama.

### 2.3. Data Science

Komponen Data Science berfokus pada pengolahan data, analisis produksi, pengembangan model, serta penyajian informasi melalui dashboard interaktif.

Aktivitas dan fitur yang dikembangkan meliputi:

- Exploratory Data Analysis (EDA) untuk memahami karakteristik data.
- Pengolahan dan persiapan data produksi buah.
- Pengembangan model untuk estimasi hasil produksi atau yield buah.
- Evaluasi dan perbandingan performa model.
- Visualisasi data dan hasil analisis menggunakan Plotly.
- Dashboard interaktif menggunakan Streamlit untuk menyajikan informasi produksi.

### 2.4. AI Services

Komponen AI menyediakan layanan kecerdasan buatan yang dapat diintegrasikan dengan aplikasi utama maupun digunakan melalui kanal pendukung.

Fitur yang dikembangkan meliputi:

- **AI Chatbot:** Menyediakan layanan percakapan untuk membantu menjawab pertanyaan pengguna.
- **Retrieval-Augmented Generation (RAG):** Menggunakan basis pengetahuan untuk menghasilkan jawaban berdasarkan informasi yang relevan.
- **Intent Classification:** Mengidentifikasi maksud atau kategori pertanyaan pengguna.
- **FAQ berbasis RAG:** Menyediakan jawaban atas pertanyaan seputar informasi Sejuzz berdasarkan dokumen pengetahuan.
- **Sentiment Analysis:** Menganalisis sentimen teks melalui layanan tunggal maupun batch.
- **Telegram Bot:** Menyediakan kanal interaksi tambahan melalui Telegram.
- **Fallback Mechanism:** Menyediakan mekanisme alternatif ketika layanan AI mengalami kendala atau timeout.

## 3. Arsitektur Sistem

Sejuzz Web menggunakan pendekatan arsitektur modular dengan memisahkan frontend, backend, AI Services, dan Data Science. Pemisahan ini memungkinkan setiap komponen dikembangkan, diuji, dan dipelihara secara lebih terstruktur.

### Gambaran Arsitektur

```text
                         USER
                           |
                           v
                 FRONTEND (React + Vite)
                           |
                           | HTTP / REST API
                           v
                  BACKEND (Node.js)
                    /           \
                   /             \
                  v               v
          PostgreSQL          AI SERVICES
          (Database)           (FastAPI)
                                  |
                    +-------------+-------------+
                    |             |             |
                    v             v             v
                 Chatbot         RAG        Sentiment &
                 Gemini        FAISS         Intent
                                  |
                                  v
                            Knowledge Base

                  DATA SCIENCE COMPONENT
                           |
                           v
                 Streamlit + Plotly
                           |
                           v
                  Dashboard Analisis
```

**Penjelasan alur sistem:**

1. Pengguna mengakses fitur melalui frontend Sejuzz Web.
2. Frontend mengirimkan permintaan ke backend melalui API.
3. Backend memproses permintaan, menjalankan logika bisnis, dan berkomunikasi dengan database PostgreSQL.
4. Untuk kebutuhan kecerdasan buatan, backend dapat meneruskan permintaan ke AI Services yang dibangun menggunakan FastAPI.
5. AI Services memproses permintaan melalui layanan chatbot, RAG, intent classification, atau sentiment analysis sesuai kebutuhan.
6. Komponen Data Science berjalan sebagai komponen analisis tersendiri dan menyajikan hasil pengolahan data melalui dashboard Streamlit.

## 4. Struktur Repositori

Seluruh komponen proyek telah diintegrasikan ke dalam satu repositori utama menggunakan pendekatan monorepo. Struktur ini memudahkan pengelolaan source code, dokumentasi, serta kolaborasi pengembangan antartim.

```text
capstone-a26cs002/
│
├── ai-services/
│   ├── app/
│   ├── data/
│   ├── ml/
│   ├── scripts/
│   └── ...
│
├── backend/
│   ├── src/
│   ├── prisma/
│   ├── docs/
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── ...
│
├── data-science/
│   ├── app.py
│   ├── data/
│   ├── models/
│   ├── notebooks/
│   ├── docs/
│   └── ...
│
├── .gitignore
└── README.md
```

| Direktori       | Deskripsi                                                                                       |
| --------------- | ----------------------------------------------------------------------------------------------- |
| `frontend/`     | Source code antarmuka website dan interaksi pengguna.                                           |
| `backend/`      | Source code API, autentikasi, proses bisnis, dan integrasi database.                            |
| `ai-services/`  | Implementasi layanan chatbot, RAG, intent classification, sentiment analysis, dan integrasi AI. |
| `data-science/` | Pengolahan data, analisis, pemodelan, evaluasi, dan dashboard.                                  |

Setiap direktori memiliki konfigurasi dan dokumentasi masing-masing sehingga pengembangan setiap komponen tetap dapat dilakukan secara terpisah meskipun berada dalam satu repositori.

## 5. Teknologi yang Digunakan

Berikut teknologi utama yang digunakan dalam pengembangan Sejuzz Web.

| Komponen                       | Teknologi                        |
| ------------------------------ | -------------------------------- |
| Frontend                       | React, Vite, Tailwind CSS, Axios |
| Backend                        | Node.js, Express.js              |
| Database                       | PostgreSQL, Prisma ORM           |
| AI Services                    | Python, FastAPI, Google Gemini   |
| Retrieval-Augmented Generation | FAISS, Gemini Embedding          |
| Machine Learning               | Python, Pandas, Scikit-learn     |
| Data Visualization             | Streamlit, Plotly                |
| Version Control                | Git, GitHub                      |
| Frontend Deployment            | Vercel                           |
| Backend dan AI Deployment      | Railway                          |
| Data Science Deployment        | Streamlit Community Cloud        |

## 6. Model AI

Model yang digunakan dalam pengembangan Sejuzz Web disimpan secara terpisah melalui Google Drive.

Model yang disertakan meliputi:

| Nama File               | Keterangan                 |
| ----------------------- | -------------------------- |
| `model_sentimen.joblib` | Model klasifikasi sentimen |
| `model_intent.joblib`   | Model klasifikasi intent   |

**Google Drive:** [Link Folder Model AI](https://drive.google.com/drive/folders/1uDLm3D2e_J_S1MOowQnu5v57YQ5YrHJg?usp=sharing)

Akses file telah diberikan kepada akun `capstone@student.devacademy.id` dengan izin Viewer.

## 7. Deployment dan Akses Aplikasi

Setiap komponen Sejuzz Web dideploy sesuai kebutuhan dan karakteristik layanannya masing-masing.

| Komponen               | Platform                  | Akses                                                            |
| ---------------------- | ------------------------- | ---------------------------------------------------------------- |
| Frontend               | Vercel                    | [Sejuzz Web](https://sejuzz-frontend.vercel.app/)                |
| Backend API            | Render                    | [Backend API](https://sejuzz-capstone.onrender.com/api/v1)       |
| AI Services            | Railway                   | [AI Service](https://sejuzz-capstone-production.up.railway.app/) |
| Data Science Dashboard | Streamlit Community Cloud | [Dashboard Sejuzz](https://sejuzz-dashboard.streamlit.app/)      |
| Database               | Neon PostgreSQL           | Terhubung melalui konfigurasi backend                            |

**Catatan:** Meskipun seluruh source code telah digabungkan dalam satu repositori, proses deployment tetap dikelola secara terpisah. Perubahan pada repositori utama tidak secara otomatis memperbarui seluruh layanan yang sudah berjalan. Pembaruan mengikuti konfigurasi deployment masing-masing komponen.

## 8. Pengujian dan Evaluasi

Pengujian dilakukan pada masing-masing komponen untuk memastikan fitur dan layanan yang dikembangkan dapat berjalan sesuai fungsinya.

Secara umum, pengujian mencakup beberapa aspek berikut:

| Komponen     | Ruang Lingkup Pengujian                                                                                              |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| Frontend     | Pengujian antarmuka dan integrasi komunikasi dengan backend.                                                         |
| Backend      | Endpoint perhitungan, autentikasi, pengelolaan data buah, riwayat, dan integrasi layanan AI.                         |
| AI Services  | Pengujian chatbot, RAG, FAQ, intent classification, sentiment analysis, serta penanganan pertanyaan di luar konteks. |
| Data Science | Pengolahan data, evaluasi model, perbandingan performa, dan dashboard visualisasi.                                   |

Pada backend, pengujian mencakup endpoint `/calculate`, `/calculate-target`, `/calculate-combination`, pengelolaan data buah, riwayat, layanan chat, sentiment analysis tunggal dan batch, serta FAQ berbasis RAG.

Pada AI Services, evaluasi juga dilakukan terhadap relevansi jawaban dan kemampuan sistem dalam menangani pertanyaan di luar cakupan informasi. Sementara itu, Data Science melakukan evaluasi terhadap hasil pemodelan dan penyajian analisis melalui dashboard.

Dokumentasi lebih lengkap mengenai skenario dan hasil pengujian dapat ditemukan pada dokumentasi masing-masing komponen.

## 9. Sumber Data dan Batasan Pengembangan

Data menjadi bagian penting dalam pengembangan sistem, khususnya untuk perhitungan hasil produksi dan pemodelan Data Science.

Pada tahap pengembangan, data yang digunakan masih mencakup data simulasi dan asumsi tim. Data tersebut belum sepenuhnya berasal dari proses penimbangan aktual di UMKM Sejuzz.

Pada komponen Data Science, dataset yang digunakan mencakup sekitar 1.800 baris data dari 18 jenis buah dan sayuran untuk mendukung proses analisis dan pemodelan.

Pada komponen AI, basis pengetahuan disiapkan untuk mendukung layanan FAQ berbasis RAG. Pengujian juga dilakukan untuk menilai relevansi jawaban dan kemampuan sistem dalam menangani pertanyaan di luar konteks.

Beberapa batasan pengembangan saat ini meliputi:

- Data produksi aktual hasil penimbangan UMKM Sejuzz belum tersedia secara menyeluruh.
- Hasil perhitungan masih bergantung pada parameter dan asumsi data yang digunakan.
- Model estimasi masih perlu dievaluasi menggunakan data primer yang lebih representatif.
- Hasil analisis belum sepenuhnya menggambarkan kondisi operasional aktual UMKM.

Dengan demikian, hasil perhitungan dan analisis perlu dipahami sebagai estimasi berdasarkan data serta parameter yang tersedia pada tahap pengembangan.

## 10. Instalasi dan Pengembangan Lokal

Repositori utama dapat di-clone menggunakan perintah berikut:

```bash
git clone https://github.com/GeraldoAugusta/capstone-a26cs002.git
cd capstone-a26cs002
```

Setiap komponen memiliki dependensi dan konfigurasi environment masing-masing.

### 10.1. Frontend

```bash
cd frontend
npm install
npm run dev
```

Pastikan konfigurasi alamat backend telah disesuaikan dengan environment yang digunakan.

### 10.2. Backend

```bash
cd backend
npm install
```

Siapkan environment variable yang dibutuhkan, termasuk konfigurasi koneksi database PostgreSQL. Jalankan migrasi database dan perintah pengembangan sesuai dokumentasi backend.

### 10.3. AI Services

```bash
cd ai-services
python -m venv .venv
```

Aktifkan virtual environment, lalu instal dependensi:

```bash
pip install -r requirements.txt
```

Siapkan konfigurasi environment untuk layanan AI, termasuk API key dan konfigurasi pendukung lainnya. Jalankan aplikasi sesuai petunjuk pada dokumentasi AI Services.

### 10.4. Data Science

```bash
cd data-science
pip install -r requirements.txt
streamlit run app.py
```

Pastikan dataset dan dependensi yang dibutuhkan tersedia sebelum menjalankan dashboard.

**Catatan:** File environment yang berisi kredensial atau API key tidak disertakan dalam repositori. Pengguna perlu menyiapkan konfigurasi lokal masing-masing sesuai kebutuhan setiap komponen.

## 11. Rencana Pengembangan Selanjutnya

Setelah tahap pengembangan Capstone Project, terdapat beberapa rencana lanjutan untuk meningkatkan kesesuaian sistem dengan kebutuhan operasional UMKM Sejuzz.

1. **Kerja Sama dengan UMKM Sejuzz**

   Melanjutkan kerja sama dengan pihak UMKM untuk memahami kebutuhan operasional dan memperoleh informasi yang lebih akurat mengenai proses produksi.

2. **Pengumpulan Data Primer**

   Melakukan penimbangan dan pencatatan hasil produksi secara langsung untuk memperoleh data aktual dari berbagai jenis buah.

3. **Penyesuaian Sistem Perhitungan**

   Memperbarui parameter dan mekanisme perhitungan agar sesuai dengan aturan serta standar operasional yang diterapkan oleh UMKM Sejuzz.

4. **Peningkatan Model Data Science**

   Menggunakan data primer untuk mengevaluasi kembali model dan meningkatkan kualitas estimasi hasil produksi.

5. **Pengembangan Layanan AI**

   Menyesuaikan basis pengetahuan, chatbot, dan layanan AI lainnya berdasarkan informasi serta kebutuhan aktual UMKM.

6. **Keberlanjutan dan Serah Terima Aplikasi**

   Menyiapkan keberlanjutan layanan, termasuk kemungkinan pengembangan layanan berbayar untuk mendukung operasional dan pemeliharaan sistem, serta mempersiapkan serah terima aplikasi kepada pihak UMKM Sejuzz.

## 12. Repository

Repositori utama proyek:

[GitHub - capstone-a26cs002](https://github.com/GeraldoAugusta/capstone-a26cs002)

Repositori ini mengintegrasikan empat komponen utama Sejuzz Web dalam satu struktur monorepo untuk memudahkan kolaborasi, pengelolaan source code, dokumentasi, dan pengembangan sistem secara berkelanjutan.

---

**Sejuzz Web.**

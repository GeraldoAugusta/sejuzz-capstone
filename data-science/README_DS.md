## Data Science

Bagian Data Science mengerjakan analisis data produksi buah, model prediksi, dan dashboard untuk mini cafe jus Sejuzz. Dashboard sudah selesai dan sudah berjalan online.

- Dashboard: https://sejuzz-dashboard.streamlit.app/
- Repositori dashboard: https://github.com/fadillahdc/Sejuzz-Dashboard
- Anggota tim DS:

1. Aria Budi Kusuma
2. Fadillah Dwi Cahyanti

### Masalah yang dikerjakan

Cafe jus perlu menentukan berapa buah yang dibeli untuk jumlah cup tertentu. Tidak semua bagian buah bisa dijadikan jus, karena kulit, biji, dan bonggol terbuang, dan banyaknya yang terbuang berbeda tiap jenis. Dari situ kami merumuskan dua pertanyaan:

1. Berapa buah yang harus disiapkan agar target cup tercapai?
2. Jenis buah mana yang hasilnya paling tidak menentu, sehingga stoknya perlu dilebihkan?

### Data

Data buah berisi 1.800 baris dari 18 jenis (17 buah dan 1 sayuran, yaitu pakcoy), 100 sampel untuk tiap jenis. Setiap baris adalah satu buah yang ditimbang.

Data ini dummy, bukan hasil timbangan dari UMKM. Kami memakainya karena data primer belum tersedia, dan semua halaman dashboard menampilkan label "DATA SIMULASI". Sumber acuan angka dan skrip pembuatannya tidak tercatat di repositori, jadi angka di dokumen ini tidak boleh dianggap mewakili kondisi cafe yang sebenarnya. Strukturnya dibuat menyerupai hasil penimbangan sungguhan supaya alur analisis, model, dan dashboard bisa dibangun dan diuji sekarang, lalu tinggal diganti data nyata.

| Kolom                                                             | Arti                                           |
| ----------------------------------------------------------------- | ---------------------------------------------- |
| `jenis_buah`, `kelompok`                                          | Nama jenis dan kelompoknya (Buah atau Sayuran) |
| `berat_buah_utuh_g`                                               | Berat buah utuh sebelum dikupas                |
| `berat_bagian_layak_g`                                            | Berat bagian yang dipakai untuk jus            |
| `berat_sisa_g`                                                    | Berat bagian yang dibuang                      |
| `yield_pct`                                                       | Berat bagian layak dibagi berat utuh           |
| `flag_outlier_yield`, `flag_outlier_berat`, `flag_duplikat_nilai` | Penanda kualitas data                          |

Arti lengkap tiap kolom ada di `data/kamus_data.csv` (repositori dashboard).

Pengolahan data dilakukan oleh `tools/bangun_dataset.py`. Skrip ini menggabungkan 18 file mentah (satu per jenis), membuang baris yang tidak valid (kosong, berat nol atau negatif, bagian layak lebih berat dari buah utuh), menghitung yield dan selisih timbangan, lalu memberi penanda. Outlier ditandai bila nilainya di luar 1,5 kali IQR pada jenis yang sama. Baris dianggap kembar bila jenis, berat utuh, berat layak, dan berat sisanya sama dengan baris lain. Hasilnya cocok dengan dataset bersih yang dipakai dashboard, dan ini diuji otomatis.

Hasil pemeriksaan: tidak ada nilai kosong; 27 baris outlier yield, 12 baris outlier berat, dan 32 baris bernilai kembar. Kolom `kondisi_buah` di file mentah kosong seluruhnya sehingga tidak dipakai. Selisih antara berat utuh dan jumlah berat layak ditambah sisa rata-rata 1,9 g, paling besar 51 g pada buah besar.

### Hasil analisis

Seluruh angka di bagian ini berasal dari data dummy.

| Temuan                             | Hasil                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------- |
| Yield tertinggi                    | Blackberry 95,9%, Blueberry 95,3%, Stroberi 93,8%                          |
| Yield terendah                     | Kelapa 25,8%, Nanas 51,0%, Melon 51,1%                                     |
| Hasil paling tidak menentu         | Kelapa (koefisien variasi 20,3%), lalu Melon 8,2% dan Nanas 7,9%           |
| Rata-rata buah 69,5%, pakcoy 88,0% | Pakcoy satu-satunya sayuran, jadi tidak bisa dibandingkan sebagai kelompok |

Untuk estimasi stok kami memakai dua angka. Yield rata-rata dipakai untuk jenis yang hasilnya stabil. Untuk jenis yang hasilnya bervariasi, dipakai P10, yaitu yield yang hanya dicapai oleh 10% sampel terburuk, supaya stok cukup walau hasilnya jelek. Contoh untuk alpukat, 100 cup dengan takaran 200 g: yield rata-rata 74,0% membutuhkan 27,0 kg (sekitar 110 buah), sedangkan P10 (69,1%) membutuhkan 28,9 kg (sekitar 118 buah). Pada kelapa, selisih antara kedua cara ini mencapai sekitar 40% lebih banyak buah.

### Model prediksi

Kami memakai regresi untuk memprediksi berat bagian layak (gram) dari jenis dan berat buah utuh. Regresi dipilih karena yang diprediksi adalah angka, bukan kategori. Forecasting tidak dibuat karena data tidak punya kolom waktu.

Data dibagi per jenis, 80% untuk latih (1.440 baris) dan 20% untuk uji (360 baris), dengan seed tetap. Baris yang kembar selalu masuk ke sisi yang sama agar salinan baris tidak bocor dari data latih ke data uji. Model dipilih dengan validasi silang 5 lipatan di data latih, sedangkan data uji hanya dipakai untuk melaporkan hasil.

| Model                                | RMSE validasi silang | RMSE uji | MAPE uji |
| ------------------------------------ | -------------------- | -------- | -------- |
| Yield rata-rata per jenis (baseline) | 40,0 g               | 42,0 g   | 4,7%     |
| Regresi linier per jenis             | 40,4 g               | 42,3 g   | 4,8%     |
| Regresi dengan suku kuadrat          | 41,5 g               | 42,4 g   | 4,8%     |

Baseline yang paling sederhana ternyata sedikit lebih baik. Artinya di data ini yield hampir tidak bergantung pada ukuran buah, sehingga model yang lebih rumit tidak menambah ketepatan. R² uji sebesar 0,989 tinggi terutama karena berat antarjenis sangat berbeda, jadi MAPE lebih tepat dipakai untuk menilai ketepatannya. Hasil ini perlu dicek ulang setelah ada data nyata.

### Dashboard

Dibuat dengan Streamlit, Plotly, dan scikit-learn, dengan 16 tes otomatis. Isinya tujuh halaman:

- Ringkasan: indikator utama dan peringkat yield.
- Yield per jenis: filter kelompok dan jenis, boxplot sebaran, tabel, unduhan.
- Kalkulator produksi: jumlah cup dari buah yang ada, dan jumlah buah untuk target cup, dengan perbandingan yield rata-rata dan P10.
- Model prediksi: perbandingan model, hasil data uji, dan percobaan prediksi.
- Temuan dan rekomendasi: kesimpulan otomatis dari data yang sedang dipakai, tabel stok per jenis, dan laporan yang bisa diunduh.
- Sentimen pengunjung: ringkasan, daftar komentar, uji kalimat sendiri.
- Data dan pembaruan: unggah CSV hasil timbangan baru (divalidasi otomatis), template, dan kamus data.

Data baru bisa diunggah kapan saja lewat halaman terakhir, jadi saat data nyata sudah ada, seluruh analisis dan rekomendasi ikut berubah tanpa mengubah kode.

### Sentimen dan hubungan dengan tim lain

Model sentimen dibuat oleh tim Gen AI. Modelnya berupa TF-IDF karakter n-gram (2 sampai 5, 42.871 fitur) dengan LinearSVC, dua kelas (positif dan negatif). Skornya diambil dari decision function, dan kalimat dengan skor di bawah 0,5 dari nol ditandai "tidak yakin". Dashboard memuat berkas modelnya langsung dan juga bisa memanggil API Sejuzz AI Service. Komentar yang tampil di dashboard adalah 400 komentar dummy untuk menguji tampilan. Angka akurasi model berasal dari tim Gen AI, bukan dari dashboard.

Untuk tim Full-stack, parameter model prediksi disimpan di `data/model_parameter.json`, dan dashboard bisa ditanam di aplikasi web lewat iframe dengan menambahkan `?embed=true` pada alamatnya.

### Keterbatasan

- Data buah dummy, dan takaran 200 g per cup hanya asumsi.
- Model dan rekomendasi dihitung dari data dummy sehingga perlu diulang dengan data timbangan nyata.
- Model sentimen hanya punya dua kelas, jadi kalimat netral dipaksa menjadi positif atau negatif.
- File yang diunggah di dashboard hanya tersimpan selama sesi dibuka.

### Menjalankan dashboard

```bash
git clone https://github.com/fadillahdc/Sejuzz-Dashboard.git
cd Sejuzz-Dashboard
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Butuh Python 3.11 atau lebih baru. Laporan analisis lengkap ada di `docs/LAPORAN_ANALISIS.md`.

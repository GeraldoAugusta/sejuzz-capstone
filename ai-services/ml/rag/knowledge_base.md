# Basis pengetahuan Asisten Sejuzz (sumber RAG)
# Format: setiap bagian diawali "## id | Judul". Isi harus sesuai fitur aplikasi yang benar-benar ada (sumber: tim FS dan tim AI).
# Setelah mengubah file ini, jalankan ulang: python3 ml/06_bangun_indeks_rag.py --model gemini-embedding-2

## tentang-aplikasi | Aplikasi ini untuk apa
Aplikasi Sejuzz membantu owner dan karyawan operasional kedai jus memperkirakan berapa cup jus yang bisa dihasilkan dari sejumlah buah, dan sebaliknya berapa buah yang perlu disiapkan untuk target cup tertentu. Hasilnya berisi estimasi cup beserta kisarannya, rincian berat, dan sisa buah. Tujuannya supaya kebutuhan buah bisa disiapkan lebih tepat dan takaran antar karyawan lebih seragam.

## menu-aplikasi | Menu dan fitur aplikasi
Menu Hitung Jus berisi Buah Satuan (tab Buah ke Cup dan tab Target Cup ke Buah) dan Buah Kombinasi, dan bisa dipakai tanpa login. Menu Takaran, Riwayat, dan Insight khusus owner dan wajib login. Ada juga chatbot Tanya AI di kanan bawah semua halaman, Pertanyaan Umum (FAQ) dan Ulasan Pelanggan di Beranda, serta dasbor Streamlit dari tim Data Science di bagian bawah Beranda.

## cara-pakai | Cara memakai kalkulator buah satuan
Buka menu Hitung Jus, pilih Buah Satuan, lalu tab Buah ke Cup. Pilih buah, isi berat dalam kg atau jumlah buah, pilih ukuran cup Small atau Large, lalu hitung. Hasilnya berisi estimasi jumlah cup beserta kisarannya, berat total, berat isi, berat kulit dan biji, takaran per cup, sisa buah, dan Catatan AI. Tidak perlu login. Pengguna juga bisa mengetik pertanyaan di chatbot Tanya AI.

## rumus-hitung | Rumus perhitungan estimasi cup
Berat total adalah berat dalam gram, atau jumlah buah dikali berat rata-rata satu buah. Berat isi adalah berat total dikurangi bagian yang susut. Berat kulit dan biji adalah berat total dikurangi berat isi. Jumlah cup adalah berat isi dibagi takaran per cup, dibulatkan ke bawah. Sisa buah adalah berat isi dikurangi jumlah cup dikali takaran. Jika owner mengatur kehilangan produksi, jumlah cup ikut berkurang. Semua angka hasil hitungan berasal dari rumus, bukan dari AI.

## arti-susut | Arti susut atau yield buah
Susut adalah persentase bagian buah yang tidak terpakai, yaitu kulit dan biji yang dibuang sebelum diblender. Yield adalah kebalikannya, yaitu bagian layak pakai dibagi berat buah utuh. Susut dihitung dari rata-rata data timbang setiap jenis buah. Semakin besar susut, semakin sedikit cup yang dihasilkan dari berat yang sama. Susut berbeda dengan kehilangan produksi, yang terjadi setelah buah diblender.

## kehilangan-produksi | Kehilangan produksi dan bedanya dengan susut
Kehilangan produksi adalah persentase daging buah yang tertinggal di blender atau saringan setelah diblender. Owner mengaturnya di menu Takaran, nilai awalnya 0 persen, dan nilainya mengurangi jumlah cup di semua perhitungan. Kehilangan produksi berbeda dengan susut: susut adalah kulit dan biji yang dibuang sebelum diblender, sedangkan kehilangan produksi terjadi setelah buah diblender.

## satuan-input | Satuan berat atau jumlah yang bisa dipakai
Jumlah bahan bisa diisi dalam kg atau dalam jumlah buah. Jika memakai jumlah buah, aplikasi mengubahnya menjadi berat dengan berat rata-rata satu buah dari data timbang. Satuan gram belum didukung, jadi 500 gram ditulis 0,5 kg. Mix Berry hanya bisa diisi dalam kg karena tidak punya berat rata-rata per buah.

## ukuran-cup | Ukuran cup small dan large
Ada dua ukuran cup, yaitu Small dan Large. Ukuran lain seperti medium atau satuan oz belum didukung. Cup Large memakai takaran lebih banyak, sehingga jumlah cup dari berat buah yang sama lebih sedikit daripada cup Small.

## takaran-awal | Takaran per cup dan nilai awalnya
Takaran per cup adalah berat isi buah yang dipakai untuk satu cup. Takaran diatur per buah dan per ukuran cup. Nilai awal di database adalah 200 gram untuk cup Small dan 300 gram untuk cup Large, dan masih berupa data contoh. Jika owner sudah mengubah takaran, takaran terbaru itulah yang dipakai untuk menghitung.

## ubah-takaran | Cara mengubah takaran per cup
Takaran diatur di menu Takaran, khusus owner dan wajib login. Owner mengisi gram daging buah per cup untuk Small dan Large pada setiap buah. Setelah disimpan, perhitungan berikutnya memakai nilai yang baru. Takaran harus lebih dari nol. Di menu yang sama owner juga bisa mengatur kehilangan produksi. Karyawan tidak perlu mengubahnya, cukup memakai takaran yang sudah ditetapkan owner.

## rentang-estimasi | Arti rentang estimasi cup
Selain satu angka estimasi, aplikasi menampilkan kisaran wajar jumlah cup, misalnya 6 sampai 8 cup. Kisaran ini dihitung dari sebaran yield setiap jenis buah pada data timbang. Artinya sebagian besar hasil diperkirakan jatuh di dalam kisaran itu. Hasil nyata bisa berada di luar kisaran, karena itu hanya perkiraan.

## data-simulasi | Asal data timbang buah
Data timbang buah yang dipakai saat ini adalah data simulasi dari tim Data Science, bukan hasil timbang nyata dari Sejuzz. Karena itu angka susut dan kisaran adalah gambaran awal dan akan diperbarui bila data nyata tersedia. Tabel Data Buah dari Tim Data Science di menu Insight menampilkan bagian terpakai, berat rata-rata, jumlah sampel, dan sumber data tiap buah. Mix Berry belum punya data timbang, angka susutnya asumsi tim.

## buah-tersedia | Daftar buah yang tersedia
Buah yang tersedia ada delapan belas, yaitu alpukat, blackberry, blueberry, buah naga, jambu merah, jeruk, kelapa, mangga, melon, mix berry, nanas, pepaya, pisang, semangka, sirsak, stroberi, terong belanda, dan tomat. Buah di luar daftar ini belum bisa dihitung.

## mix-berry | Mix Berry
Mix Berry bisa dihitung, tetapi hanya dengan satuan kg karena tidak punya berat rata-rata per buah. Mix Berry belum punya data timbang dari tim Data Science, dan angka susutnya masih asumsi tim.

## buah-tidak-ada | Jika buah tidak ada di daftar
Jika buah yang ditanyakan tidak ada di daftar, aplikasi menyampaikan bahwa buah itu belum ada di data dan menampilkan buah yang tersedia. Pilih salah satu buah dari daftar itu, atau minta owner dan tim pengembang menambahkan data buah baru.

## satu-buah | Buah satuan: satu jenis buah per perhitungan
Kalkulator Buah Satuan dan asisten chat menghitung satu jenis buah untuk setiap perhitungan. Untuk jus campuran, gunakan fitur Buah Kombinasi di menu Hitung Jus.

## buah-kombinasi | Fitur Buah Kombinasi
Buah Kombinasi ada di menu Hitung Jus dan bisa dipakai tanpa login. Pengguna memilih Buah A dan Buah B lalu mengisi berat masing-masing. Setiap buah dihitung dengan takarannya sendiri, lalu jumlah cup keduanya dijumlahkan. Contoh: 2 kg mangga dan 1 kg jeruk menghasilkan 4 cup dan 2 cup, total 6 cup. Porsi tiap buah ditampilkan dari perbandingan beratnya, misalnya 67 persen banding 33 persen, beserta sisa isi tiap buah. Maksimal dua buah dan kedua buah harus berbeda. Belum ada daftar menu kombinasi resmi Sejuzz. Bedanya dengan Buah Satuan, Buah Satuan hanya menghitung satu jenis buah.

## hitung-kebutuhan | Menghitung kebutuhan buah dari target cup
Fitur Target Cup ke Buah ada di menu Hitung Jus, Buah Satuan, tab Target Cup ke Buah. Fitur ini juga bisa dibuka dari tombol Target Cup di Beranda dan tombol Buka Target Cup di chatbot, tanpa login. Pengguna mengisi jumlah cup yang ingin dibuat, lalu aplikasi menampilkan berapa kg buah utuh yang perlu disiapkan dan perkiraan jumlah buahnya. Contoh: 20 cup mangga Large butuh sekitar 8,5 kg. Hanya untuk satu jenis buah per hitungan. Di asisten chat, jika ukuran cup tidak disebut, kedua ukuran dihitung sekaligus.

## nol-cup | Kenapa hasilnya nol cup
Hasil nol cup berarti berat isi buah belum cukup untuk satu cup penuh dengan takaran yang dipilih. Tambah jumlah buahnya, atau pilih ukuran cup yang lebih kecil. Berat isi tetap ditampilkan, jadi pengguna bisa melihat berapa yang tersedia.

## sisa-buah | Arti sisa buah
Sisa buah adalah berat isi buah yang tersisa setelah dibagi menjadi cup penuh. Jumlahnya selalu lebih kecil dari takaran satu cup. Sisa ini bisa dipakai untuk cup berikutnya atau diperhitungkan dalam persiapan buah.

## akurasi-estimasi | Seberapa akurat estimasinya
Estimasi bukan jaminan hasil produksi. Hasil nyata dipengaruhi ukuran dan kualitas buah, tingkat kematangan, dan cara mengolah. Karena itu aplikasi menampilkan kisaran, bukan hanya satu angka. Owner dapat mencatat jumlah cup yang benar-benar jadi lewat tombol Isi Hasil Asli di menu Riwayat, supaya selisih dan ketepatan estimasi bisa dilihat.

## rentang-lebar | Kenapa rentang beberapa buah lebar
Rentang lebih lebar untuk buah yang bagian layaknya sangat bervariasi. Kelapa adalah yang paling bervariasi, sehingga rentang cup-nya lebar. Blackberry, blueberry, dan stroberi sangat stabil, sehingga rentangnya sempit. Semangka dan melon berada di tengah.

## pesan-error | Arti pesan kesalahan input
Jumlah atau berat harus berupa angka lebih dari nol. Satuan harus kg atau jumlah buah, dan ukuran cup harus Small atau Large. Jika data belum lengkap, aplikasi atau asisten akan meminta bagian yang kurang, misalnya jenis buah, jumlah, atau ukuran cup. Perbaiki isian sesuai pesan, lalu hitung lagi.

## baca-hasil | Cara membaca hasil perhitungan
Hasil menampilkan beberapa angka. Berat total adalah berat buah sebelum diolah. Berat kulit dan biji adalah bagian yang terbuang. Berat isi adalah bagian yang bisa dipakai. Takaran per cup adalah gram daging buah untuk satu cup. Jumlah cup adalah estimasi cup penuh, beserta kisarannya. Sisa buah adalah isi yang belum cukup untuk satu cup. Catatan AI memberi penjelasan singkat dari hasil hitungan.

## fitur-chat | Cara memakai chatbot Tanya AI
Chatbot Tanya AI ada di tombol kanan bawah semua halaman dan bisa dipakai tanpa login. Ia menjawab pertanyaan dengan kalimat bebas tentang estimasi cup, kebutuhan buah untuk target cup, takaran, susut, dan cara memakai aplikasi. Contoh: lima kilo semangka jadi berapa cup large, butuh berapa kg mangga untuk 20 cup, takaran melon berapa gram. Di bawah kotak chat ada petunjuk dan tombol menuju fitur Target Cup. Pertanyaan di luar topik jus ditolak.

## asisten-sibuk | Jika penjelasan AI tidak muncul
Jika layanan AI sedang sibuk atau kuotanya habis, jawaban bisa lambat atau singkat, dan penjelasan diganti kalimat singkat dari template. Angka estimasi, kisaran, dan sisa buah tetap benar karena dihitung dengan rumus. Coba lagi beberapa saat kemudian jika ingin penjelasan yang lebih lengkap.

## batas-asisten | Hal yang tidak dikerjakan aplikasi
Aplikasi tidak mengelola stok, penjualan, keuangan, harga beli, keuntungan, pembelian ke supplier, jadwal karyawan, multi-outlet, atau perizinan. Menu Insight dan Riwayat bukan laporan penjualan, keuangan, atau stok. Riwayat hanya mencatat perhitungan dan belum bisa dihapus dari web.

## pengguna-aplikasi | Siapa yang memakai aplikasi
Aplikasi dipakai oleh owner dan karyawan operasional Sejuzz. Kalkulator, Buah Kombinasi, Target Cup, chatbot, FAQ, dan ulasan bisa dipakai tanpa login. Owner yang sudah login juga bisa membuka menu Takaran, Riwayat, dan Insight.

## login-owner | Login owner dan menu yang terkunci
Login lewat tombol Masuk di kanan atas dengan email dan password. Popup Masuk juga muncul otomatis kalau menu bergembok diklik. Setelah login, menu Takaran, Riwayat, dan Insight terbuka. Tidak ada pendaftaran akun karena akun owner dibuat oleh tim pengembang. Login diperlukan supaya takaran tidak diubah sembarangan dan data riwayat hanya dilihat owner.

## riwayat | Riwayat dan Isi Hasil Asli
Menu Riwayat khusus owner. Isinya semua perhitungan, yang bisa difilter berdasarkan Satuan, Kombinasi, Target Cup, atau Chat AI. Di setiap baris ada tombol Isi Hasil Asli untuk mencatat jumlah cup yang benar-benar jadi. Aplikasi lalu menampilkan selisih, rata-rata selisih, dan ketepatan estimasi dalam persen untuk tim Data Science. Tab Chat AI berisi riwayat percakapan chatbot. Riwayat belum bisa dihapus dari web.

## insight | Halaman Insight
Menu Insight khusus owner. Isinya buah yang paling sering dihitung, buah dengan cup terbanyak dan tersedikit per kg dan per buah, grafik cup per kg untuk semua buah (Small dan Large), serta tabel Data Buah dari Tim Data Science. Insight bukan laporan penjualan, keuangan, atau stok.

## ulasan-sentimen | Ulasan pelanggan dan analisis sentimen
Ulasan Pelanggan ada di Beranda (6 ulasan terbaru), dengan tombol Tulis ulasan dan tombol Selengkapnya ke halaman semua ulasan. Siapa saja boleh menulis ulasan tanpa login, maksimal 500 karakter. AI menentukan apakah ulasan Positif atau Negatif, dan jika kurang yakin muncul label Perlu Dicek. Halaman semua ulasan menampilkan rekap jumlah positif dan negatif serta filter. Ulasan yang hanya berisi emoji tidak bisa dianalisis.

## faq-beranda | Pertanyaan Umum (FAQ)
Pertanyaan Umum (FAQ) ada di Beranda di bawah Ulasan Pelanggan, dan bisa dibuka dari link Bantuan atau FAQ di footer. Pengguna memilih salah satu tombol pertanyaan atau menulis sendiri, lalu AI menjawab dari panduan aplikasi beserta sumbernya. Jika pertanyaan tidak ada di panduan, muncul pesan Belum ada jawaban di panduan.

## dasbor-ds | Dasbor Sejuzz dari tim Data Science
Dasbor Streamlit buatan tim Data Science tampil di bagian paling bawah Beranda sebelum footer, dengan tombol Buka di tab baru. Pemuatan pertama bisa lambat. Jika Streamlit sedang tidur, klik tombolnya untuk membangunkannya.

// ============================================================
// DATA BUAH UNTUK MODE LOKAL (VITE_USE_MOCK=true)
//
// Isinya SAMA PERSIS dengan isi tabel takaran_buah di backend (Revi),
// yang dihitung dari dataset tim DS (data_buah_gabungan.csv):
//   - faktor_susut   = 1 − rata-rata yield_pct per buah (100 sampel per buah)
//   - berat rata-rata = rata-rata berat_buah_utuh_g per buah
//   Catatan DS: semua sampel di dataset berlabel sumber_data = SIMULASI.
//   - Mix Berry      = asumsi tim (tidak ada sampelnya di dataset)
//   - takaran 200 g (Small) / 300 g (Large) = data contoh dari backend, bisa diubah owner di halaman Takaran
// Pakcoy ada di dataset tapi tidak ada di tabel backend, jadi tidak ditampilkan.
// ============================================================
import { dariBackendBuah } from './adapter'

export const UKURAN_CUP = [
  { id: 'small', label: 'Small', volume: '12 oz' },
  { id: 'large', label: 'Large', volume: '16 oz' },
]

// DATA_BACKEND_BUAH = salinan PERSIS respons backend GET /api/v1/buah (tabel takaran_buah, 12 Nov 2026).
// Frontend tidak memakai bentuk ini langsung: semuanya lewat adapter dariBackendBuah() (utils/adapter.js),
// sama seperti saat memanggil backend asli. Jadi kalau mock jalan, backend asli juga akan jalan.
export const DATA_BACKEND_BUAH = [
  { id: 69, nama_buah: 'Alpukat', berat_rata_per_buah_gram: 247, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.2603, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 70, nama_buah: 'Mangga', berat_rata_per_buah_gram: 358, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.2919, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 71, nama_buah: 'Buah Naga', berat_rata_per_buah_gram: 390, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.3284, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 72, nama_buah: 'Jambu Merah', berat_rata_per_buah_gram: 206, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.2178, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 73, nama_buah: 'Pisang', berat_rata_per_buah_gram: 128, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.3607, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 74, nama_buah: 'Sirsak', berat_rata_per_buah_gram: 743, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.3319, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 75, nama_buah: 'Semangka', berat_rata_per_buah_gram: 3381, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.489, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 76, nama_buah: 'Melon', berat_rata_per_buah_gram: 1210, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.4895, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 77, nama_buah: 'Tomat', berat_rata_per_buah_gram: 117, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.0855, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 78, nama_buah: 'Nanas', berat_rata_per_buah_gram: 1213, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.4903, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 79, nama_buah: 'Pepaya', berat_rata_per_buah_gram: 1218, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.3792, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 80, nama_buah: 'Kelapa', berat_rata_per_buah_gram: 879, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.7423, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 81, nama_buah: 'Jeruk', berat_rata_per_buah_gram: 181, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.2693, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 82, nama_buah: 'Terong Belanda', berat_rata_per_buah_gram: 88, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.2994, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 83, nama_buah: 'Stroberi', berat_rata_per_buah_gram: 258, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.062, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 84, nama_buah: 'Blueberry', berat_rata_per_buah_gram: 126, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.047, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 85, nama_buah: 'Blackberry', berat_rata_per_buah_gram: 124, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.0414, kehilangan_produksi_persen: 0, sumber_data: 'dataset_ds', sumber_takaran: 'data_contoh', jumlah_sampel: 100 },
  { id: 86, nama_buah: 'Mix Berry', berat_rata_per_buah_gram: null, gram_per_cup_small: 200, gram_per_cup_large: 300, faktor_susut: 0.0489, kehilangan_produksi_persen: 0, sumber_data: 'asumsi_tim', sumber_takaran: 'data_contoh', jumlah_sampel: 0 },
]

// Bentuk yang dipakai komponen: { id, nama, rendemen, berat_rata_g, takaran: { small, large }, sumber_data, ... }
export const BUAH = DATA_BACKEND_BUAH.map(dariBackendBuah)

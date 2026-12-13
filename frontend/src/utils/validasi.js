/** "2,5" → 2.5 ; "" → NaN */
export function keAngka(teks) {
  if (teks === '' || teks == null) return NaN
  return Number(String(teks).replace(',', '.'))
}

/** Validasi di sisi frontend sebelum kirim ke API. Kembalikan pesan error atau ''. */
export function validasiNilai(teks, tipe) {
  const n = keAngka(teks)
  if (teks === '') return tipe === 'berat' ? 'Isi berat buah' : 'Isi jumlah buah'
  if (Number.isNaN(n)) return 'Masukkan angka yang benar'
  if (n <= 0) return 'Harus lebih dari 0'
  if (tipe === 'jumlah' && !Number.isInteger(n)) return 'Jumlah buah harus bilangan bulat'
  if (tipe === 'berat' && n > 500) return 'Berat terlalu besar (maks. 500 kg)'
  if (tipe === 'jumlah' && n > 5000) return 'Jumlah terlalu banyak'
  return ''
}

// Foto buah asli, disimpan di public/buah/.
// - Sebagian besar dipotong dari banner Sejuzz (public/banner-sejuzz.webp).
// - Semangka, Nanas, Kelapa, Terong Belanda dari dataset Fruits-360 (CC BY-SA 4.0).
// - Blueberry dipotong dari banner Sejuzz, Blackberry dari foto mixberry.
// Buah yang belum punya foto (mis. Sirsak) tampil sebagai huruf awal.
// Untuk menambah / mengganti foto: taruh file .webp di public/buah/ lalu daftarkan namanya di FOTO.
const FOTO = {
  Alpukat: 'alpukat',
  Mangga: 'mangga',
  'Buah Naga': 'buah-naga',
  'Jambu Merah': 'jambu-merah',
  Pisang: 'pisang',
  Sirsak: 'sirsak',
  Semangka: 'semangka',
  Melon: 'melon',
  Tomat: 'tomat',
  Nanas: 'nanas',
  Pepaya: 'pepaya',
  Kelapa: 'kelapa',
  Jeruk: 'jeruk',
  'Terong Belanda': 'terong-belanda',
  Stroberi: 'stroberi',
  Blueberry: 'blueberry',
  Blackberry: 'blackberry',
  'Mix Berry': 'mixberry',
  MixBerry: 'mixberry',
}

export default function GambarBuah({ nama = '', className = 'h-9 w-9' }) {
  const file = FOTO[nama]

  if (!file)
    return (
      <span
        aria-hidden
        className={`${className} grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-mint-200 to-mint-300 font-display font-semibold text-tinta-900/70`}
      >
        {nama.charAt(0) || '·'}
      </span>
    )

  return (
    <img
      src={`/buah/${file}.webp`}
      alt=""
      loading="lazy"
      className={`${className} shrink-0 rounded-full object-cover ring-2 ring-white`}
    />
  )
}

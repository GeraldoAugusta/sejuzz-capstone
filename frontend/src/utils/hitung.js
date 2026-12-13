// Rumus perhitungan — dipakai di mode lokal dan untuk Insight.
// Di mode backend, estimasi dihitung oleh backend Express (Revi) dengan rumus yang sama.
// Data buah (yield & berat rata-rata) dari dataset tim DS: data_buah_gabungan.csv / dataset_per_buah.
// Rumus:
//   daging layak          = berat utuh × yield
//   layak setelah hilang  = daging layak × (1 − kehilangan produksi)
//   jumlah cup            = ⌊layak setelah hilang ÷ takaran per cup⌋
//   kebutuhan buah utuh   = (target cup × takaran) ÷ (yield × (1 − kehilangan))

/** Ubah input (kg atau jumlah buah) menjadi gram total. */
export function keGram({ tipe_input, nilai }, buah) {
  if (tipe_input === 'jumlah') return nilai * buah.berat_rata_g
  return nilai * 1000 // berat dalam kg
}

/**
 * Pecah berat total menjadi:
 * - berat_isi_g      : daging buah (berat × yield)
 * - berat_kulit_g    : kulit & biji
 * - berat_hilang_g   : daging yang tertinggal di blender/saringan
 * - isi_layak_g      : daging yang benar-benar bisa dibuat jus
 */
export function pecahBerat(beratTotalG, buah, kehilangan = 0) {
  const isi = beratTotalG * buah.rendemen
  const hilang = isi * kehilangan
  return { berat_isi_g: isi, berat_kulit_g: beratTotalG - isi, berat_hilang_g: hilang, isi_layak_g: isi - hilang }
}

/** Estimasi satu buah. `kehilangan` = pecahan 0–1 (mis. 0.05 untuk 5%). */
export function hitungSatu({ buah, tipe_input, nilai, ukuran_cup, kehilangan = 0 }) {
  const takaran = buah.takaran[ukuran_cup]
  const beratTotal = keGram({ tipe_input, nilai }, buah)
  const b = pecahBerat(beratTotal, buah, kehilangan)
  const jumlah_cup = Math.floor(b.isi_layak_g / takaran)
  return {
    buah_id: buah.id,
    nama: buah.nama,
    ukuran_cup,
    berat_total_g: beratTotal,
    ...b,
    kehilangan_persen: kehilangan * 100,
    takaran_per_cup_g: takaran,
    jumlah_cup,
    sisa_isi_g: b.isi_layak_g - jumlah_cup * takaran,
  }
}

/**
 * Estimasi kombinasi 2 buah (Buah A + Buah B) — sama dengan backend (/calculate-combination):
 *   cup tiap buah = ⌊isi layak buah itu ÷ takaran buah itu⌋
 *   total cup     = cup Buah A + cup Buah B
 *   porsi         = berat buah ÷ berat kedua buah (hanya untuk ditampilkan)
 */
export function hitungKombinasi({ items, ukuran_cup, kehilangan = 0 }) {
  const rincian = items.map(({ buah, tipe_input, nilai }) => {
    const takaran = buah.takaran[ukuran_cup]
    const beratTotal = keGram({ tipe_input, nilai }, buah)
    const b = pecahBerat(beratTotal, buah, kehilangan)
    const cup = Math.floor(b.isi_layak_g / takaran)
    return {
      buah_id: buah.id,
      nama: buah.nama,
      tipe_input,
      nilai,
      berat_total_g: beratTotal,
      ...b,
      takaran_per_cup_g: takaran,
      jumlah_cup: cup,
      sisa_isi_g: b.isi_layak_g - cup * takaran,
    }
  })
  return lengkapiKombinasi(rincian, ukuran_cup, kehilangan)
}

/** Tambah total cup & porsi (dari berat) ke rincian kombinasi. Dipakai juga oleh adapter backend. */
export function lengkapiKombinasi(rincian, ukuran_cup, kehilangan = 0, totalDariBackend) {
  const totalBerat = rincian.reduce((n, r) => n + r.berat_total_g, 0) || 1
  const denganPorsi = rincian.map((r) => ({ ...r, porsi_persen: Math.round((r.berat_total_g / totalBerat) * 100) }))
  return {
    nama: `Jus ${rincian.map((r) => r.nama).join(' + ')}`,
    ukuran_cup,
    kehilangan_persen: kehilangan * 100,
    jumlah_cup: totalDariBackend ?? rincian.reduce((n, r) => n + r.jumlah_cup, 0),
    rincian: denganPorsi,
  }
}

/**
 * Kebalikan dari estimasi: mau X cup, butuh berapa buah?
 * (bagian "B. Kebutuhan buah untuk target cup" di kalkulator tim DS)
 */
export function hitungKebutuhan({ buah, target_cup, ukuran_cup, kehilangan = 0 }) {
  const takaran = buah.takaran[ukuran_cup]
  const daging = target_cup * takaran
  const utuh = daging / (buah.rendemen * (1 - kehilangan))
  return {
    buah_id: buah.id,
    nama: buah.nama,
    ukuran_cup,
    target_cup,
    takaran_per_cup_g: takaran,
    kehilangan_persen: kehilangan * 100,
    daging_dibutuhkan_g: daging,
    berat_utuh_g: utuh,
    berat_kulit_g: utuh * (1 - buah.rendemen),
    berat_hilang_g: utuh * buah.rendemen * kehilangan,
    perkiraan_jumlah_buah: buah.berat_rata_g ? Math.ceil(utuh / buah.berat_rata_g) : null,
  }
}

/**
 * Insight:
 * - cup per kg   = 1000 × rendemen ÷ takaran per cup
 * - cup per buah = berat rata-rata 1 buah × rendemen ÷ takaran per cup
 * - paling sering dihitung = jumlah kemunculan buah di riwayat (buah kombinasi ikut dihitung)
 */
export function hitungInsight({ buah, riwayat, ukuran_cup }) {
  const bulat = (n) => Math.round(n * 10) / 10

  const cup_per_kg = buah
    .map((b) => ({ buah_id: b.id, nama: b.nama, nilai: bulat((1000 * b.rendemen) / b.takaran[ukuran_cup]) }))
    .sort((a, b) => b.nilai - a.nilai)

  const cup_per_buah = buah
    .filter((b) => b.berat_rata_g)
    .map((b) => ({ buah_id: b.id, nama: b.nama, nilai: bulat((b.berat_rata_g * b.rendemen) / b.takaran[ukuran_cup]) }))
    .sort((a, b) => b.nilai - a.nilai)

  const hitungan = {}
  for (const r of riwayat) {
    for (const b of r.buah) {
      hitungan[b.buah_id] ??= { buah_id: b.buah_id, nama: b.nama, jumlah_hitung: 0 }
      hitungan[b.buah_id].jumlah_hitung += 1
    }
  }
  const paling_sering_dihitung = Object.values(hitungan)
    .sort((a, b) => b.jumlah_hitung - a.jumlah_hitung)
    .slice(0, 5)

  return {
    ukuran_cup,
    total_riwayat: riwayat.length,
    paling_sering_dihitung,
    cup_per_kg,
    cup_per_buah,
  }
}
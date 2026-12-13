// ============================================================
// ADAPTER: mengubah data dari backend (nama kolom database Revi)
// menjadi bentuk yang dipakai komponen frontend, dan sebaliknya.
//
// Kalau nama kolom di backend berubah, CUKUP ubah file ini.
// ============================================================

/**
 * Baris tabel `takaran_buah` → objek buah frontend.
 *
 * Backend                          Frontend
 * id                            →  id
 * nama_buah                     →  nama
 * faktor_susut (bagian terbuang)→  rendemen = 1 − faktor_susut (bagian yang jadi jus)
 * berat_rata_per_buah_gram      →  berat_rata_g (null = hanya bisa input kg)
 * gram_per_cup_small / _large   →  takaran: { small, large }
 * kehilangan_produksi_persen    →  kehilangan_persen
 * sumber_data, sumber_takaran,
 * jumlah_sampel                 →  sama
 */
export function dariBackendBuah(r) {
  return {
    id: r.id,
    nama: r.nama_buah,
    rendemen: bulat4(1 - Number(r.faktor_susut ?? 0)),
    berat_rata_g: r.berat_rata_per_buah_gram ?? null,
    takaran: { small: Number(r.gram_per_cup_small), large: Number(r.gram_per_cup_large) },
    kehilangan_persen: Number(r.kehilangan_produksi_persen ?? 0),
    sumber_data: r.sumber_data ?? '',
    sumber_takaran: r.sumber_takaran ?? '',
    jumlah_sampel: r.jumlah_sampel ?? 0,
  }
}

/** Perubahan takaran dari halaman Takaran → bentuk kolom backend. */
export function keBackendTakaran({ buah_id, small, large }) {
  return { id: buah_id, gram_per_cup_small: small, gram_per_cup_large: large }
}

/**
 * Baris tabel `riwayat_perhitungan` → objek riwayat frontend.
 * Butuh daftar buah untuk mengambil nama buah dari fruit_id.
 *
 * Backend                 Frontend
 * id                   →  id
 * created_at           →  waktu
 * fruit_id             →  buah[0].buah_id (+ nama dari daftar buah)
 * cup_size             →  ukuran_cup ('small' | 'large')
 * tipe_input           →  buah[0].tipe_input ('berat' | 'jumlah')
 * nilai_input          →  buah[0].nilai (kg atau jumlah buah); kalau kosong pakai weight_kg
 * estimated_cups       →  jumlah_cup
 * remaining_flesh_gram →  sisa_isi_g
 * cup_nyata            →  cup_nyata
 */
export function dariBackendRiwayat(r, daftarBuah = []) {
  const fruitId = r.fruit_id ?? r.fruitId
  const buah = daftarBuah.find((b) => b.id === fruitId)
  const tipe = normalTipe(r.tipe_input ?? r.unit)
  const nilai = r.nilai_input ?? r.amount ?? r.weight_kg
  const nama = r.nama_buah ?? buah?.nama ?? `Buah #${fruitId}`
  return {
    id: r.id,
    waktu: r.created_at ?? r.createdAt,
    jenis: 'satu',
    judul: `Jus ${nama}`,
    ukuran_cup: String(r.cup_size ?? r.cupSize ?? '').toLowerCase(),
    buah: [{ buah_id: fruitId, nama, tipe_input: tipe, nilai: Number(nilai) }],
    jumlah_cup: Number(r.estimated_cups ?? r.estimatedCups ?? 0),
    sisa_isi_g: r.remaining_flesh_gram ?? null,
    cup_nyata: r.cup_nyata ?? null,
  }
}

// Terima 'kg' / 'berat' → 'berat'; 'buah' / 'jumlah' / 'count' → 'jumlah'
function normalTipe(t = '') {
  const s = String(t).toLowerCase()
  return ['jumlah', 'buah', 'count', 'pcs'].includes(s) ? 'jumlah' : 'berat'
}

/**
 * Balasan POST /api/v1/auth/login → { token, user: { id, nama, email, peran } }.
 * Menerima juga nama kolom Inggris (name, role, access_token) atau bungkus { data: {...} }.
 */
export function dariBackendLogin(res) {
  const d = res?.data && !res.token ? res.data : res
  const u = d?.user ?? {}
  return {
    token: d?.token ?? d?.access_token ?? d?.accessToken,
    user: {
      id: u.id,
      nama: u.nama ?? u.name ?? u.username ?? 'Owner',
      email: u.email ?? '',
      peran: u.peran ?? u.role ?? 'owner',
    },
  }
}

const bulat4 = (n) => Math.round(n * 10000) / 10000

/** Backend membungkus data: { status: 'success', data: ... }. Ambil isinya. */
export const isi = (res) => (Array.isArray(res) ? res : (res?.data ?? res))

/** Ambil angka pertama yang ada dari beberapa kemungkinan nama kolom. */
export const ambilAngka = (obj, ...kunci) => {
  for (const k of kunci) {
    const v = obj?.[k]
    if (v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v))) return Number(v)
  }
  return undefined
}

/** Tipe input frontend ↔ unit backend: 'berat' ↔ 'kg', 'jumlah' ↔ 'buah' */
export const keUnit = (tipe) => (tipe === 'jumlah' ? 'buah' : 'kg')

/** Catatan AI & sumber hitungan dari backend (aiInsight, dihitungOleh). */
export function infoAI(res) {
  return {
    catatan_ai: res?.aiInsight ?? res?.ai_insight ?? null,
    dihitung_oleh: res?.dihitungOleh ?? res?.dihitung_oleh ?? null,
  }
}

/**
 * Baris tabel riwayat_chat → { id, waktu, pesan, balasan }.
 * Kolom: user_message, ai_response, created_at (nama lain juga diterima).
 */
export function dariBackendChat(r) {
  return {
    id: r.id,
    waktu: r.created_at ?? r.createdAt,
    pesan: r.user_message ?? r.message ?? r.pesan ?? '',
    balasan: r.ai_response ?? r.reply ?? r.balasan ?? '',
  }
}

/**
 * Label sentimen dari backend/AI → 'positif' | 'negatif' | 'netral'.
 * Menerima: 'positif'/'positive'/'POS'/1, 'negatif'/'negative'/'NEG'/0, 'netral'/'neutral'.
 */
export function normalSentimen(v) {
  const s = String(v ?? '').toLowerCase()
  if (s === '1' || s.startsWith('pos')) return 'positif'
  if (s === '0' || s.startsWith('neg')) return 'negatif'
  if (s.startsWith('net') || s.startsWith('neu')) return 'netral'
  return s || 'netral'
}

/**
 * Satu ulasan dari backend → { id, nama, teks, sentimen, keyakinan, yakin, peringatan, waktu }
 * Format Revi (POST /sentimen): { teks, sentimen: 'positif'|'negatif', skor: 0.91, yakin: true, peringatan: null }
 * yakin = false → di tampilan diberi label "Perlu Dicek" (arahan tim AI).
 */
export function dariBackendUlasan(r = {}) {
  const keyakinan = ambilAngka(r, 'skor', 'confidence', 'score', 'probability', 'keyakinan')
  return {
    id: r.id ?? r._id ?? `${r.created_at ?? ''}-${r.text ?? r.ulasan ?? ''}`,
    nama: r.nama ?? r.name ?? r.customer_name ?? r.nama_pelanggan ?? '',
    teks: r.teks ?? r.text ?? r.ulasan ?? r.review ?? r.message ?? r.isi ?? r.komentar ?? '',
    sentimen: normalSentimen(r.label ?? r.sentimen ?? r.sentiment ?? r.prediction ?? r.hasil),
    // keyakinan disimpan sebagai persen 0–100
    keyakinan: keyakinan === undefined ? null : keyakinan <= 1 ? Math.round(keyakinan * 100) : Math.round(keyakinan),
    yakin: r.yakin !== false,
    peringatan: r.peringatan ?? null,
    waktu: r.created_at ?? r.createdAt ?? r.waktu ?? null,
  }
}

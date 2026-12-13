import axios from 'axios'
import { mockServer } from './mockServer'
import {
  ambilAngka,
  dariBackendBuah,
  dariBackendUlasan,
  dariBackendChat,
  dariBackendLogin,
  dariBackendRiwayat,
  infoAI,
  isi,
  keUnit,
} from './adapter'
import { hitungInsight, hitungKebutuhan, hitungKombinasi, hitungSatu, lengkapiKombinasi, pecahBerat } from './hitung'

// Alamat backend tanpa "/api/v1" di belakang (endpoint di bawah sudah menulis /api/v1/...).
// Kalau di .env terlanjur ditulis lengkap ".../api/v1" atau pakai nama VITE_API_URL, tetap diterima.
export const API_BASE = (import.meta.env.VITE_API_BASE ?? import.meta.env.VITE_API_URL ?? '')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api\/v1$/, '')

// false = MODE BACKEND: panggil backend Express (Revi) di VITE_API_BASE  ← dipakai aplikasi asli
// true  = MODE LOKAL: tanpa backend, data buah (= isi tabel backend) & hitungan di browser
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export const http = axios.create({
  baseURL: `${API_BASE}`,
  timeout: 20000, // hitungan & chatbot memakai AI → bisa agak lama
})

const get = (url) => http.get(url).then((r) => r.data)
const post = (url, body) => http.post(url, body).then((r) => r.data)
const put = (url, body) => http.put(url, body).then((r) => r.data)
const patch = (url, body) => http.patch(url, body).then((r) => r.data)

// Nama kolom hasil produksi asli di body PATCH /api/v1/history/:id (kolom database: cup_nyata)
const KOLOM_CUP_NYATA = 'cup_nyata'

// Nama kolom teks ulasan di body POST /api/v1/sentimen (dari Revi: "teks")
const KOLOM_ULASAN = 'teks'

// Backend belum menyimpan ulasan (belum ada GET daftar ulasan).
// Sementara itu ulasan yang dikirim disimpan di browser perangkat ini supaya tetap tampil.
const KUNCI_ULASAN = 'sejuzz-ulasan'
const ulasanLokal = {
  ambil() {
    try {
      return JSON.parse(localStorage.getItem(KUNCI_ULASAN)) ?? []
    } catch {
      return []
    }
  },
  tambah(u) {
    try {
      localStorage.setItem(KUNCI_ULASAN, JSON.stringify([u, ...ulasanLokal.ambil()].slice(0, 100)))
    } catch {
      // penyimpanan browser tidak tersedia → ulasan hanya tampil sampai halaman ditutup
    }
  },
}

// Kehilangan produksi (%) yang terakhir disimpan owner di halaman Takaran.
// Diingat di browser supaya selalu ikut terkirim ke /calculate walaupun GET /fruits belum mengembalikan nilai terbaru.
const KUNCI_KEHILANGAN = 'sejuzz-kehilangan-persen'
const kehilanganTersimpan = {
  ambil() {
    try {
      const v = localStorage.getItem(KUNCI_KEHILANGAN)
      return v === null ? null : Number(v)
    } catch {
      return null
    }
  },
  simpan(v) {
    try {
      localStorage.setItem(KUNCI_KEHILANGAN, String(v))
    } catch {
      // abaikan
    }
  },
}
// Nilai yang dipakai: yang disimpan owner di perangkat ini, kalau tidak ada pakai nilai dari database buah
const persenKehilangan = (buah) => kehilanganTersimpan.ambil() ?? (buah.kehilangan_persen || 0)

// Daftar buah disimpan sementara supaya hasil hitungan bisa dilengkapi (berat isi, kulit, sisa)
let cacheBuah = null
async function cariBuah(id) {
  const daftar = cacheBuah ?? (await api.getBuah())
  const buah = daftar.find((b) => b.id === Number(id))
  if (!buah) throw new Error('Buah tidak ditemukan. Muat ulang halaman.')
  return buah
}

// ============================================================
// SEMUA panggilan ke backend ada di sini (kontrak API dari Revi).
// Halaman cukup memanggil api.namaFungsi(), tidak peduli mode lokal atau backend.
// Semua respons backend berbentuk { status: 'success', data: ... } → diambil isinya lewat isi().
// ============================================================
export const api = {
  // ---------- Buah ----------
  // GET /api/v1/fruits → [{ id, nama_buah, faktor_susut, gram_per_cup_small, gram_per_cup_large, berat_rata_per_buah_gram, ... }]
  async getBuah() {
    if (USE_MOCK) return mockServer.getBuah()
    cacheBuah = isi(await get('/api/v1/fruits')).map(dariBackendBuah)
    return cacheBuah
  },

  // ---------- Kalkulator ----------
  // POST /api/v1/calculate  { fruitId, amount, unit: 'kg'|'buah', cupSize: 'small'|'large', kehilangan_produksi_persen }
  //   → { estimatedCups, aiInsight, dihitungOleh, ... }
  async hitungSatu(body) {
    if (USE_MOCK) return mockServer.hitungSatu(body)
    const buah = await cariBuah(body.buah_id)
    const res = isi(
      await post('/api/v1/calculate', {
        fruitId: buah.id,
        amount: body.nilai,
        unit: keUnit(body.tipe_input),
        cupSize: body.ukuran_cup,
        kehilangan_produksi_persen: persenKehilangan(buah),
      }),
    )
    // Rincian berat dihitung dari data buah; jumlah cup memakai angka dari backend.
    const lokal = hitungSatu({ ...body, buah, kehilangan: persenKehilangan(buah) / 100 })
    const cup = ambilAngka(res, 'estimatedCups', 'estimated_cups', 'jumlah_cup') ?? lokal.jumlah_cup
    // rentang: { cup_min, cup_max } → ditampilkan "kisaran 11–13 cup"
    const min = ambilAngka(res?.rentang, 'cup_min', 'min')
    const max = ambilAngka(res?.rentang, 'cup_max', 'max')
    return {
      ...lokal,
      jumlah_cup: cup,
      rentang: min !== undefined && max !== undefined ? { min, max } : null,
      sisa_isi_g: Math.max(0, ambilAngka(res, 'remainingFleshGram', 'remaining_flesh_gram') ?? lokal.isi_layak_g - cup * lokal.takaran_per_cup_g),
      ...infoAI(res),
    }
  },

  // POST /api/v1/calculate-target  { fruitId, targetCups, cupSize }  → { beratKgDibutuhkan, estimasiJumlahBuah, ... }
  async hitungKebutuhan(body) {
    if (USE_MOCK) return mockServer.hitungKebutuhan(body)
    const buah = await cariBuah(body.buah_id)
    const res = isi(
      await post('/api/v1/calculate-target', { fruitId: buah.id, targetCups: body.target_cup, cupSize: body.ukuran_cup }),
    )
    const k = persenKehilangan(buah) / 100
    const lokal = hitungKebutuhan({ ...body, buah, kehilangan: k })
    const kg = ambilAngka(res, 'beratKgDibutuhkan', 'berat_kg_dibutuhkan')
    const utuh = kg !== undefined ? kg * 1000 : lokal.berat_utuh_g
    const b = pecahBerat(utuh, buah, k)
    return {
      ...lokal,
      berat_utuh_g: utuh,
      berat_kulit_g: b.berat_kulit_g,
      berat_hilang_g: b.berat_hilang_g,
      perkiraan_jumlah_buah: ambilAngka(res, 'estimasiJumlahBuah', 'estimasi_jumlah_buah') ?? lokal.perkiraan_jumlah_buah,
      ...infoAI(res),
    }
  },

  // POST /api/v1/calculate-combination
  //   { fruitA_id, amountA, unitA, fruitB_id, amountB, unitB, cupSize }
  //   → { totalCups, detailA: { cups, ... }, detailB: { cups, ... } }   (total = cup A + cup B)
  async hitungKombinasi(body) {
    if (USE_MOCK) return mockServer.hitungKombinasi(body)
    const [a, b] = body.buah
    const [buahA, buahB] = await Promise.all([cariBuah(a.buah_id), cariBuah(b.buah_id)])
    const res = isi(
      await post('/api/v1/calculate-combination', {
        fruitA_id: buahA.id,
        amountA: a.nilai,
        unitA: keUnit(a.tipe_input),
        fruitB_id: buahB.id,
        amountB: b.nilai,
        unitB: keUnit(b.tipe_input),
        cupSize: body.ukuran_cup,
      }),
    )
    const lokal = hitungKombinasi({
      items: [
        { ...a, buah: buahA },
        { ...b, buah: buahB },
      ],
      ukuran_cup: body.ukuran_cup,
    })
    const detail = [res?.detailA, res?.detailB]
    const rincian = lokal.rincian.map((r, i) => {
      const cup = ambilAngka(detail[i], 'cups', 'estimatedCups') ?? r.jumlah_cup
      return { ...r, jumlah_cup: cup, sisa_isi_g: Math.max(0, r.isi_layak_g - cup * r.takaran_per_cup_g) }
    })
    return {
      ...lengkapiKombinasi(rincian, body.ukuran_cup, 0, ambilAngka(res, 'totalCups', 'total_cups')),
      ...infoAI(res),
    }
  },

  // ---------- Takaran & kehilangan produksi (owner, wajib token) ----------
  // PUT /api/v1/fruits/:id  { gram_per_cup_small, gram_per_cup_large, kehilangan_produksi_persen }
  async updateTakaranBuah(list) {
    if (USE_MOCK) return mockServer.updateTakaranBuah(list)
    const lama = cacheBuah ?? (await api.getBuah())
    const berubah = list.filter((t) => {
      const b = lama.find((x) => x.id === t.buah_id)
      return !b || b.takaran.small !== t.small || b.takaran.large !== t.large
    })
    await Promise.all(
      berubah.map((t) =>
        put(`/api/v1/fruits/${t.buah_id}`, { gram_per_cup_small: t.small, gram_per_cup_large: t.large }),
      ),
    )
    return api.getBuah()
  },

  // Kehilangan produksi disimpan per buah di backend (kolom kehilangan_produksi_persen).
  // Di web diatur sekali untuk semua buah.
  async getPengaturan() {
    if (USE_MOCK) return mockServer.getPengaturan()
    const daftar = await api.getBuah()
    const dariDatabase = Math.max(0, ...daftar.map((b) => b.kehilangan_persen || 0))
    return { kehilangan_persen: kehilanganTersimpan.ambil() ?? dariDatabase }
  },

  async updatePengaturan({ kehilangan_persen }) {
    if (USE_MOCK) return mockServer.updatePengaturan({ kehilangan_persen })
    const daftar = cacheBuah ?? (await api.getBuah())
    await Promise.all(
      daftar.map((b) => put(`/api/v1/fruits/${b.id}`, { kehilangan_produksi_persen: kehilangan_persen })),
    )
    kehilanganTersimpan.simpan(kehilangan_persen)
    await api.getBuah()
    return { kehilangan_persen }
  },

  // ---------- Riwayat ----------
  // GET /api/v1/history → baris riwayat_perhitungan
  async getRiwayat() {
    if (USE_MOCK) return mockServer.getRiwayat()
    const [res, buah] = await Promise.all([get('/api/v1/history'), cacheBuah ?? api.getBuah()])
    return isi(res)
      .map((r) => dariBackendRiwayat(r, buah))
      .sort((x, y) => new Date(y.waktu) - new Date(x.waktu))
  },

  // PATCH /api/v1/history/:id  { cup_nyata } → isi hasil produksi asli (untuk tim DS menghitung akurasi)
  async isiCupNyata(id, cup) {
    if (USE_MOCK) return mockServer.isiCupNyata(id, cup)
    return isi(await patch(`/api/v1/history/${id}`, { [KOLOM_CUP_NYATA]: cup }))
  },

  // Backend belum menyediakan hapus riwayat → tombol hapus hanya ada di mode lokal
  bisaHapusRiwayat: USE_MOCK,
  hapusRiwayat: () => mockServer.hapusRiwayat(),

  // ---------- Insight (dihitung di frontend dari data buah + riwayat) ----------
  // Riwayat hanya diambil kalau owner sudah login (GET /history wajib token).
  getInsight: (ukuran_cup) => {
    if (USE_MOCK) return mockServer.getInsight(ukuran_cup)
    const login = Boolean(http.defaults.headers.common.Authorization)
    return Promise.all([api.getBuah(), login ? api.getRiwayat().catch(() => []) : []]).then(([buah, riwayat]) =>
      hitungInsight({ buah, riwayat, ukuran_cup }),
    )
  },

  // ---------- Chatbot AI ----------
  // POST /api/v1/chat  { message } → { reply, intent_source, ... }
  async chat(pesan) {
    if (USE_MOCK) return mockServer.chat(pesan)
    const res = isi(await post('/api/v1/chat', { message: pesan }))
    return { balasan: res?.reply ?? res?.balasan ?? '', sumber: res?.intent_source ?? null }
  },

  // GET /api/v1/chat/history → baris riwayat_chat
  async getRiwayatChat() {
    if (USE_MOCK) return mockServer.getRiwayatChat()
    return isi(await get('/api/v1/chat/history'))
      .map(dariBackendChat)
      .sort((x, y) => new Date(y.waktu) - new Date(x.waktu))
  },

  // ---------- Ulasan pelanggan + analisis sentimen (AI lewat backend, tanpa login) ----------
  // POST /api/v1/sentimen  { teks } → { teks, sentimen: 'positif'|'negatif', skor, yakin, peringatan }
  async kirimUlasan(teks) {
    if (USE_MOCK) return mockServer.kirimUlasan()
    const res = isi(await post('/api/v1/sentimen', { [KOLOM_ULASAN]: teks }))
    const ulasan = dariBackendUlasan({
      id: `${Date.now()}`,
      waktu: new Date().toISOString(),
      ...res,
      [KOLOM_ULASAN]: res?.[KOLOM_ULASAN] ?? teks,
    })
    ulasanLokal.tambah(ulasan)
    return ulasan
  },

  // GET /api/v1/sentimen → semua ulasan yang pernah masuk (disimpan di database backend)
  async getUlasan() {
    if (USE_MOCK) return mockServer.getUlasan()
    try {
      const res = isi(await get('/api/v1/sentimen'))
      const daftar = Array.isArray(res) ? res : (res?.ulasan ?? res?.items ?? [])
      return daftar
        .map(dariBackendUlasan)
        .filter((u) => u.teks)
        .sort((a, b) => new Date(b.waktu ?? 0) - new Date(a.waktu ?? 0))
    } catch (err) {
      // cadangan: kalau server belum punya GET daftar ulasan, tampilkan ulasan dari perangkat ini
      if ([404, 405].includes(err?.response?.status)) return ulasanLokal.ambil()
      throw err
    }
  },

  // ---------- FAQ / panduan aplikasi (RAG tim AI lewat backend, tanpa login) ----------
  // POST /api/v1/ai/faq  { message } → { status: 'answered'|..., answer, rag: { sumber, skor } }
  async tanyaFaq(pesan) {
    if (USE_MOCK) return mockServer.chat()
    const res = isi(await post('/api/v1/ai/faq', { message: pesan }))
    return {
      terjawab: (res?.status ?? 'answered') === 'answered' && Boolean(res?.answer),
      jawaban: res?.answer ?? '',
      sumber: res?.rag?.sumber ?? [],
    }
  },

  // ---------- Akun (hanya owner) ----------
  // POST /api/v1/login  { email, password } → { token, user }
  // Setelah login, token dikirim otomatis di header  Authorization: Bearer <token>  (lihat utils/auth.js)
  login: (body) => (USE_MOCK ? mockServer.login(body) : post('/api/v1/login', body).then(dariBackendLogin)),
}

/** Ubah error apa pun (Axios / mode lokal) jadi kalimat yang bisa dibaca pengguna. */
export function pesanError(err) {
  const data = err?.response?.data
  if (data?.error) return typeof data.error === 'string' ? data.error : data.error.message
  if (data?.message) return data.message
  if (err?.code === 'ECONNABORTED') return 'Server terlalu lama merespons. Coba lagi sebentar.'
  if (err?.request && !err?.response) return 'Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.'
  if (err?.response?.status === 429) return 'Layanan sedang sibuk (batas kuota). Coba lagi beberapa saat lagi.'
  if (err?.response?.status >= 500) return 'Terjadi masalah di server. Coba lagi nanti.'
  if (err?.message && !err?.response) return err.message
  return 'Terjadi kesalahan. Coba lagi.'
}

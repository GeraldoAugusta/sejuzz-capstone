// MODE LOKAL: meniru backend di browser (dipakai kalau VITE_USE_MOCK=true / backend belum bisa diakses).
// Ada jeda (loading), validasi, dan error
// dengan bentuk yang sama seperti error Axios (error.response.data.error).
import { BUAH } from './mockData'
import { hitungSatu, hitungKombinasi, hitungKebutuhan, hitungInsight } from './hitung'

// v3: data buah = data backend/dataset DS (id 69–86), tanpa menu kombinasi. Versi lama di browser diabaikan.
const STORAGE_KEY = 'sejuzz-mock-takaran-v3'
const JEDA_MS = 600

// Pengaturan umum. kehilangan_persen = daging yang tertinggal di blender/saringan (0–50%).
// (harus ditulis SEBELUM muatDb() dipanggil)
const PENGATURAN_AWAL = { kehilangan_persen: 0 }

// Salinan data yang bisa diubah lewat halaman Takaran (meniru database).
let db = muatDb()

function muatDb() {
  const awal = { buah: structuredClone(BUAH), pengaturan: { ...PENGATURAN_AWAL } }
  try {
    const simpanan = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (simpanan?.buah) return { pengaturan: { ...PENGATURAN_AWAL }, ...simpanan }
  } catch {
    // localStorage tidak tersedia → pakai data awal
  }
  return awal
}

function simpanDb() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // abaikan; data tetap ada di memori selama halaman terbuka
  }
}

const tunggu = (data) => new Promise((ok) => setTimeout(() => ok(structuredClone(data)), JEDA_MS))

function gagal(status, pesan) {
  return new Promise((_, tolak) =>
    setTimeout(() => {
      const err = new Error(pesan)
      err.response = { status, data: { error: pesan } }
      tolak(err)
    }, JEDA_MS),
  )
}

function validasiInput({ buah_id, tipe_input, nilai }) {
  const buah = db.buah.find((b) => b.id === Number(buah_id))
  if (!buah) return { pesan: 'Buah tidak ditemukan' }
  if (!['berat', 'jumlah'].includes(tipe_input)) return { pesan: 'Tipe input harus berat atau jumlah' }
  if (typeof nilai !== 'number' || Number.isNaN(nilai) || nilai <= 0)
    return { pesan: `Berat/jumlah ${buah.nama} harus lebih dari 0` }
  if (tipe_input === 'jumlah' && !buah.berat_rata_g)
    return { pesan: `${buah.nama} hanya bisa dihitung dengan berat (kg)` }
  if (tipe_input === 'jumlah' && !Number.isInteger(nilai))
    return { pesan: `Jumlah ${buah.nama} harus bilangan bulat` }
  return { buah }
}

const cekCup = (u) => ['small', 'large'].includes(u)
const kehilangan = () => (db.pengaturan?.kehilangan_persen ?? 0) / 100

// Akun uji untuk mode lokal saja. Di backend asli, akun owner dibuat di tabel users (tidak ada halaman daftar).
const AKUN_OWNER = { id: 1, nama: 'Owner Sejuzz', email: 'owner@sejuzz.com', password: 'sejuzz123', peran: 'owner' }

// Riwayat hitung — meniru tabel riwayat_hitung di database
const RIWAYAT_KEY = 'sejuzz-mock-riwayat'

function muatRiwayat() {
  try {
    const list = JSON.parse(localStorage.getItem(RIWAYAT_KEY))
    if (Array.isArray(list)) return list
  } catch {
    /* abaikan */
  }
  return []
}

function simpanRiwayat(list) {
  try {
    localStorage.setItem(RIWAYAT_KEY, JSON.stringify(list.slice(0, 200)))
  } catch {
    /* abaikan */
  }
}

function catatRiwayat(entri) {
  simpanRiwayat([{ id: Date.now(), waktu: new Date().toISOString(), ...entri }, ...muatRiwayat()])
}

function cekEmailPassword(email, password) {
  if (!email?.trim()) return 'Email wajib diisi'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Format email tidak valid'
  if (!password) return 'Password wajib diisi'
  if (password.length < 6) return 'Password minimal 6 karakter'
  return ''
}

function buatSesi(akun) {
  const user = { id: akun.id, nama: akun.nama, email: akun.email, peran: akun.peran } // password tidak ikut dikirim
  return { token: `lokal-${user.id}-${Date.now()}`, user }
}

export const mockServer = {
  getBuah: () => tunggu(db.buah),

  hitungSatu(body) {
    if (!cekCup(body.ukuran_cup)) return gagal(400, 'Pilih ukuran cup')
    const v = validasiInput(body)
    if (v.pesan) return gagal(400, v.pesan)
    const hasil = hitungSatu({ ...body, buah: v.buah, kehilangan: kehilangan() })
    catatRiwayat({
      jenis: 'satu',
      judul: v.buah.nama,
      ukuran_cup: body.ukuran_cup,
      buah: [{ buah_id: v.buah.id, nama: v.buah.nama, tipe_input: body.tipe_input, nilai: body.nilai }],
      jumlah_cup: hasil.jumlah_cup,
    })
    return tunggu(hasil)
  },

  // Kombinasi: 2 buah, total cup = cup A + cup B
  hitungKombinasi(body) {
    if (!cekCup(body.ukuran_cup)) return gagal(400, 'Pilih ukuran cup')
    if (!Array.isArray(body.buah) || body.buah.length !== 2) return gagal(400, 'Masukkan 2 buah')
    if (body.buah[0].buah_id === body.buah[1].buah_id) return gagal(400, 'Pilih dua buah yang berbeda')

    const items = []
    for (const input of body.buah) {
      const v = validasiInput(input)
      if (v.pesan) return gagal(400, v.pesan)
      items.push({ ...input, buah: v.buah })
    }
    const hasil = hitungKombinasi({ items, ukuran_cup: body.ukuran_cup, kehilangan: kehilangan() })
    catatRiwayat({
      jenis: 'kombinasi',
      judul: hasil.nama,
      ukuran_cup: body.ukuran_cup,
      buah: items.map((it) => ({
        buah_id: it.buah.id,
        nama: it.buah.nama,
        tipe_input: it.tipe_input,
        nilai: it.nilai,
      })),
      jumlah_cup: hasil.jumlah_cup,
    })
    return tunggu(hasil)
  },

  // Mau X cup → butuh berapa buah?
  hitungKebutuhan({ buah_id, target_cup, ukuran_cup } = {}) {
    if (!cekCup(ukuran_cup)) return gagal(400, 'Pilih ukuran cup')
    const buah = db.buah.find((b) => b.id === Number(buah_id))
    if (!buah) return gagal(400, 'Pilih jenis buah')
    if (!Number.isInteger(target_cup) || target_cup < 1) return gagal(400, 'Target cup harus bilangan bulat minimal 1')
    if (target_cup > 1000) return gagal(400, 'Target cup maksimal 1.000')
    const hasil = hitungKebutuhan({ buah, target_cup, ukuran_cup, kehilangan: kehilangan() })
    catatRiwayat({
      jenis: 'target',
      judul: buah.nama,
      ukuran_cup,
      buah: [{ buah_id: buah.id, nama: buah.nama, tipe_input: 'berat', nilai: Math.round(hasil.berat_utuh_g / 100) / 10 }],
      jumlah_cup: target_cup,
    })
    return tunggu(hasil)
  },

  // ---------- Pengaturan ----------
  getPengaturan: () => tunggu(db.pengaturan),

  updatePengaturan({ kehilangan_persen } = {}) {
    if (typeof kehilangan_persen !== 'number' || Number.isNaN(kehilangan_persen) || kehilangan_persen < 0 || kehilangan_persen > 50)
      return gagal(400, 'Kehilangan produksi harus 0–50%')
    db.pengaturan = { ...db.pengaturan, kehilangan_persen }
    simpanDb()
    return tunggu(db.pengaturan)
  },

  updateTakaranBuah(list) {
    for (const t of list) {
      if (!(t.small > 0) || !(t.large > 0)) return gagal(400, 'Takaran harus lebih dari 0 gram')
    }
    db.buah = db.buah.map((b) => {
      const t = list.find((x) => x.buah_id === b.id)
      if (!t || (t.small === b.takaran.small && t.large === b.takaran.large)) return b
      // takaran yang diubah owner bukan lagi "data_contoh"
      return { ...b, takaran: { small: t.small, large: t.large }, sumber_takaran: 'diatur_owner' }
    })
    simpanDb()
    return tunggu(db.buah)
  },

  // ---------- Chatbot: hanya tersedia lewat backend ----------
  chat: () => gagal(503, 'Chatbot hanya bisa dipakai saat web tersambung ke backend (VITE_USE_MOCK=false).'),
  getRiwayatChat: () => tunggu([]),
  kirimUlasan: () => gagal(503, 'Analisis sentimen hanya bisa dipakai saat web tersambung ke backend (VITE_USE_MOCK=false).'),
  getUlasan: () => tunggu([]),

  // ---------- Akun uji mode lokal (hanya owner yang bisa masuk) ----------
  login({ email, password } = {}) {
    const pesan = cekEmailPassword(email, password)
    if (pesan) return gagal(400, pesan)
    if (email.trim().toLowerCase() !== AKUN_OWNER.email || password !== AKUN_OWNER.password)
      return gagal(401, 'Email atau password salah.')
    return tunggu(buatSesi(AKUN_OWNER))
  },

  // ---------- Riwayat ----------
  getRiwayat: () => tunggu(muatRiwayat()),

  isiCupNyata(id, cup) {
    if (!Number.isInteger(cup) || cup < 0) return gagal(400, 'Cup nyata harus bilangan bulat 0 atau lebih')
    const list = muatRiwayat()
    const ada = list.find((r) => String(r.id) === String(id))
    if (!ada) return gagal(404, 'Riwayat tidak ditemukan')
    simpanRiwayat(list.map((r) => (String(r.id) === String(id) ? { ...r, cup_nyata: cup } : r)))
    return tunggu({ ...ada, cup_nyata: cup })
  },

  hapusRiwayat() {
    simpanRiwayat([])
    return tunggu({ ok: true })
  },

  // ---------- Insight ----------
  getInsight(ukuran_cup = 'large') {
    if (!cekCup(ukuran_cup)) return gagal(400, 'Ukuran cup tidak valid')
    return tunggu(hitungInsight({ buah: db.buah, riwayat: muatRiwayat(), ukuran_cup }))
  },

  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* abaikan */
    }
    db = { buah: structuredClone(BUAH), pengaturan: { ...PENGATURAN_AWAL } }
    return tunggu(true)
  },
}
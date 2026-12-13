import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, pesanError } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import { angka } from '../utils/format'
import { useToast } from '../components/Toast'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import Ikon from '../components/Ikon'
import GambarBuah from '../components/GambarBuah'

const FILTER = [
  { id: 'semua', label: 'Semua' },
  { id: 'satu', label: 'Satuan' },
  { id: 'kombinasi', label: 'Kombinasi' },
  { id: 'target', label: 'Target Cup' },
  { id: 'chat', label: 'Chat AI' },
]

const formatWaktu = (iso) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const LABEL_JENIS = { satu: 'Buah satuan', kombinasi: 'Kombinasi', target: 'Target cup' }

// Keterangan baris riwayat. Untuk "target", nilai = kg buah yang dibutuhkan.
const keterangan = (r) =>
  r.jenis === 'target'
    ? `Butuh ${r.buah[0].nama} ${angka(r.buah[0].nilai)} kg · cup ${r.ukuran_cup}`
    : `${r.buah.map((b) => `${b.nama} ${formatInput(b)}`).join(' + ')} · cup ${r.ukuran_cup}`

const formatInput = (b) => `${angka(b.nilai)}${b.tipe_input === 'berat' ? ' kg' : ' buah'}`

export default function Riwayat() {
  const { data, setData, loading, error, muatUlang } = useMuatData(api.getRiwayat)
  const { addToast } = useToast()
  const [filter, setFilter] = useState('semua')
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [menghapus, setMenghapus] = useState(false)

  if (loading)
    return (
      <div className="flex items-center gap-3 py-16 text-mint-300">
        <Spinner /> Memuat riwayat…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const daftar = filter === 'semua' ? data : data.filter((r) => r.jenis === filter)
  const modeChat = filter === 'chat'

  async function hapusSemua() {
    setMenghapus(true)
    try {
      await api.hapusRiwayat()
      setData([])
      addToast('Riwayat dihapus.', 'success')
    } catch (err) {
      addToast(pesanError(err), 'error')
    } finally {
      setMenghapus(false)
      setKonfirmasi(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* filter + hapus */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-sm" role="group" aria-label="Filter riwayat">
          {FILTER.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              aria-pressed={filter === f.id}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-extrabold transition ${
                filter === f.id ? 'bg-brand-500 text-white' : 'text-tinta-700 hover:bg-brand-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {!modeChat && api.bisaHapusRiwayat && data.length > 0 &&
          (konfirmasi ? (
            <div className="flex items-center gap-2 text-sm">
              <span className="font-bold text-white">Hapus semua riwayat?</span>
              <button onClick={() => setKonfirmasi(false)} className="btn btn-secondary px-4 py-2 text-sm">
                Batal
              </button>
              <button onClick={hapusSemua} disabled={menghapus} className="btn bg-merah-600 px-4 py-2 text-sm text-white hover:bg-merah-600/90">
                {menghapus ? <Spinner /> : 'Ya, hapus'}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setKonfirmasi(true)}
              className="flex items-center gap-1.5 text-sm font-bold text-mint-300 hover:text-white"
            >
              <Ikon nama="hapus" className="h-4 w-4" /> Hapus riwayat
            </button>
          ))}
      </div>

      {modeChat ? (
        <RiwayatChat />
      ) : daftar.length === 0 ? (
        <div className="kartu flex flex-col items-center gap-4 py-12 text-center">
          <div className="flex -space-x-3" aria-hidden>
            <GambarBuah nama="Jeruk" className="h-16 w-16 shadow-lembut" />
            <GambarBuah nama="Pisang" className="h-16 w-16 shadow-lembut" />
            <GambarBuah nama="Melon" className="h-16 w-16 shadow-lembut" />
          </div>
          <p className="font-bold text-tinta-900">Belum ada riwayat{filter !== 'semua' && ' untuk filter ini'}.</p>
          <p className="max-w-xs text-sm text-tinta-700">Setiap kali kamu menekan “Hitung estimasi”, hasilnya tercatat di sini.</p>
          <Link to="/hitung" className="btn btn-primary px-5 py-2.5 text-sm">
            Mulai menghitung
          </Link>
        </div>
      ) : (
        <>
        <RingkasanAkurasi daftar={daftar} />
        <ul className="space-y-3">
          {daftar.map((r) => (
            <BarisRiwayat
              key={r.id}
              r={r}
              onTersimpan={(cup) => setData((d) => d.map((x) => (x.id === r.id ? { ...x, cup_nyata: cup } : x)))}
            />
          ))}
        </ul>
        </>
      )}
    </div>
  )
}

const selisihCup = (r) => r.cup_nyata - r.jumlah_cup

/** Ringkasan seberapa tepat estimasi dibanding hasil produksi asli (dipakai tim DS menghitung akurasi) */
function RingkasanAkurasi({ daftar }) {
  const terisi = daftar.filter((r) => r.cup_nyata != null && r.jumlah_cup > 0)
  if (terisi.length === 0)
    return (
      <p className="rounded-2xl bg-white/80 px-4 py-3 text-sm text-tinta-700">
        💡 Setelah produksi, tekan <b>Isi Hasil Asli</b> di tiap baris dan masukkan jumlah cup yang benar-benar jadi. Data ini
        dipakai tim Data Science untuk mengukur akurasi estimasi.
      </p>
    )
  const rataSelisih = terisi.reduce((n, r) => n + Math.abs(selisihCup(r)), 0) / terisi.length
  const akurasi =
    terisi.reduce((n, r) => n + Math.max(0, 1 - Math.abs(selisihCup(r)) / Math.max(r.cup_nyata, r.jumlah_cup)), 0) /
    terisi.length
  return (
    <div className="grid grid-cols-3 gap-3">
      {[
        ['Hasil asli terisi', `${terisi.length} / ${daftar.length}`],
        ['Rata-rata selisih', `± ${angka(Math.round(rataSelisih * 10) / 10)} cup`],
        ['Ketepatan estimasi', `${Math.round(akurasi * 100)}%`],
      ].map(([judul, nilai]) => (
        <div key={judul} className="kartu !p-4 text-center">
          <p className="text-xs font-bold text-tinta-700">{judul}</p>
          <p className="mt-1 font-display text-2xl font-semibold text-tinta-900">{nilai}</p>
        </div>
      ))}
    </div>
  )
}

/** Satu baris riwayat + isian "Cup Nyata" (PATCH /api/v1/history/:id) */
function BarisRiwayat({ r, onTersimpan }) {
  const { addToast } = useToast()
  const [ubah, setUbah] = useState(false)
  const [nilai, setNilai] = useState(r.cup_nyata != null ? String(r.cup_nyata) : '')
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState('')

  async function simpan(e) {
    e.preventDefault()
    const cup = Number(nilai)
    if (nilai === '' || !Number.isInteger(cup) || cup < 0) return setError('Isi jumlah cup (bilangan bulat, 0 atau lebih).')
    setMenyimpan(true)
    setError('')
    try {
      await api.isiCupNyata(r.id, cup)
      onTersimpan(cup)
      setUbah(false)
      addToast('Hasil asli tersimpan.', 'success')
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setMenyimpan(false)
    }
  }

  const ada = r.cup_nyata != null
  const selisih = ada ? selisihCup(r) : 0

  return (
    <li className="kartu !py-4">
      <div className="flex items-center gap-4">
        <div className="flex shrink-0 -space-x-3">
          {r.buah.map((b) => (
            <GambarBuah key={b.buah_id} nama={b.nama} className="h-12 w-12" />
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-extrabold text-tinta-900">{r.judul}</p>
            <span className="rounded-full bg-mint-100 px-2 py-0.5 text-[11px] font-extrabold text-tinta-700">
              {LABEL_JENIS[r.jenis] ?? r.jenis}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm text-tinta-700">{keterangan(r)}</p>
          <p className="mt-0.5 text-xs text-tinta-700/80">{formatWaktu(r.waktu)}</p>
        </div>

        <div className="shrink-0 text-right">
          <p className="font-display text-3xl font-semibold leading-none text-brand-500">{angka(r.jumlah_cup)}</p>
          <p className="text-xs font-bold text-tinta-700">cup estimasi</p>
        </div>
      </div>

      {/* hasil produksi asli */}
      <div className="mt-3 border-t border-garis pt-3">
        {ubah ? (
          <form onSubmit={simpan} className="flex flex-wrap items-center gap-2" noValidate>
            <label htmlFor={`cup-${r.id}`} className="text-sm font-bold text-tinta-900">
              Cup yang benar-benar jadi:
            </label>
            <input
              id={`cup-${r.id}`}
              type="text"
              inputMode="numeric"
              autoFocus
              value={nilai}
              onChange={(e) => {
                setNilai(e.target.value.replace(/\D/g, ''))
                setError('')
              }}
              className="input !w-24 !py-2 text-right"
              placeholder="0"
            />
            <button type="submit" disabled={menyimpan} className="btn btn-primary px-4 py-2 text-sm">
              {menyimpan ? <Spinner /> : 'Simpan'}
            </button>
            <button type="button" onClick={() => setUbah(false)} className="btn btn-secondary px-4 py-2 text-sm">
              Batal
            </button>
            {error && <p className="w-full text-sm font-medium text-merah-600">{error}</p>}
          </form>
        ) : ada ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="text-tinta-700">
              Hasil asli: <b className="text-tinta-900">{angka(r.cup_nyata)} cup</b>{' '}
              <span
                className={`ml-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                  selisih === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-krem text-tinta-700'
                }`}
              >
                {selisih === 0 ? 'tepat' : `selisih ${selisih > 0 ? '+' : ''}${angka(selisih)} cup`}
              </span>
            </p>
            <button type="button" onClick={() => setUbah(true)} className="text-xs font-extrabold text-brand-500 hover:underline">
              Ubah
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setUbah(true)}
            className="rounded-full border border-brand-500/40 px-3 py-1.5 text-xs font-extrabold text-brand-500 hover:bg-brand-100"
          >
            + Isi Hasil Asli
          </button>
        )}
      </div>
    </li>
  )
}

/** Riwayat percakapan chatbot (tabel riwayat_chat di backend) — hanya owner */
function RiwayatChat() {
  const { data, loading, error, muatUlang } = useMuatData(api.getRiwayatChat)

  if (loading)
    return (
      <div className="flex items-center gap-3 py-16 text-mint-300">
        <Spinner /> Memuat riwayat chat…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  if (data.length === 0)
    return (
      <div className="kartu py-12 text-center">
        <p className="font-bold text-tinta-900">Belum ada percakapan dengan asisten AI.</p>
        <p className="mt-1 text-sm text-tinta-700">Pertanyaan dari tombol “Tanya AI” akan tercatat di sini.</p>
      </div>
    )

  return (
    <ul className="space-y-3">
      {data.map((c) => (
        <li key={c.id} className="kartu space-y-2 !py-4">
          <p className="text-xs text-tinta-700/80">{c.waktu ? formatWaktu(c.waktu) : ''}</p>
          <p className="text-sm">
            <b className="text-brand-600">Pertanyaan:</b> {c.pesan}
          </p>
          <p className="whitespace-pre-line rounded-xl bg-krem px-3 py-2 text-sm text-tinta-900">
            <b>AI:</b> {c.balasan}
          </p>
        </li>
      ))}
    </ul>
  )
}

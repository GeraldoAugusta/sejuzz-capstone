import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import { UKURAN_CUP } from '../utils/mockData'
import { useAuth } from '../components/AuthProvider'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import GambarBuah from '../components/GambarBuah'
import { KartuUlasan } from '../components/Ulasan'
import BagianFaq from '../components/BagianFaq'
import DasborDS from '../components/DasborDS'

const fmt = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })

const KEUNGGULAN = ['Takaran seragam', 'Tahu sisa buah', 'Bisa dari HP']

/**
 * Beranda — bisa dibuka TANPA login. Urutan dari atas ke bawah:
 * 1. Hero (foto jus)
 * 2. Pilihan Buah — kartu buah yang bergerak ke samping
 * 3. Buah paling hemat & paling boros (cup terbanyak / tersedikit per kg)
 * 4. Cara Pakai
 * 5. Ulasan Pelanggan — 6 ulasan terbaru + sentimen AI, tombol "Selengkapnya" ke /ulasan
 * 6. Pertanyaan Umum (FAQ) — dijawab AI dari panduan (POST /api/v1/ai/faq)
 * 7. Dasbor Sejuzz — dasbor Streamlit tim Data Science (iframe)
 * 8. Informasi (footer — ada di components/Footer.jsx, tampil di semua halaman)
 */
export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      {/* ===== Hero: foto penuh selebar layar ===== */}
      <section className="relative left-1/2 -mt-4 w-screen -translate-x-1/2 lg:-mt-8">
        <img src="/hero-jus.webp" alt="Aneka jus buah segar dalam botol" className="absolute inset-0 h-full w-full object-cover" />
        {/* lapisan gelap supaya tulisan putih terbaca */}
        <div className="absolute inset-0 bg-gradient-to-r from-tinta-900/90 via-tinta-900/65 to-tinta-900/20" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-tinta-900/50 to-transparent" aria-hidden />

        <div className="relative mx-auto flex min-h-[560px] max-w-6xl flex-col justify-center px-4 pb-28 pt-12 sm:min-h-[600px] sm:px-8 lg:min-h-[640px]">
          <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-white/15 py-1 pl-1 pr-3 text-sm font-semibold text-white backdrop-blur">
            <img src="/logo-sejuzz.png" alt="" className="h-7 w-7 rounded-full" />
            {user ? `Halo, ${user.nama.split(' ')[0]}!` : 'Selamat datang di Sejuzz'}
          </span>

          <p className="font-display text-lg font-semibold text-mint-300 sm:text-xl">Fresh Fruit Everyday.</p>
          <h1 className="mt-2 max-w-2xl text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            Hitung Jus Kini Lebih Mudah!
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">
            Masukkan berat atau jumlah buah, lalu lihat berapa cup jus yang bisa dibuat dan sisa buahnya.
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
            {KEUNGGULAN.map((k) => (
              <li key={k} className="flex items-center gap-2 font-semibold text-white">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-oranye-500 text-kayu-tua" aria-hidden>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </span>
                {k}
              </li>
            ))}
          </ul>

          {/* Kalkulator bisa dipakai siapa saja (karyawan tidak perlu login) */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/hitung" className="btn bg-oranye-500 px-6 py-3.5 text-kayu-tua shadow-md hover:bg-kayu-terang">
              Hitung Buah Satuan
            </Link>
            <Link to="/hitung?jenis=kombinasi" className="btn border-2 border-white/80 px-6 py-3.5 text-white hover:bg-white/10">
              Buah Kombinasi
            </Link>
            <Link to="/hitung?mode=target" className="btn border-2 border-white/80 px-6 py-3.5 text-white hover:bg-white/10">
              Target Cup
            </Link>
          </div>
        </div>
      </section>

      {/* key: isi dimuat ulang saat status login berubah */}
      <IsiBeranda key={user ? 'owner' : 'tamu'} login={!!user} />

      <CaraPakai />

      <UlasanPelanggan />

      <BagianFaq />

      <DasborDS />
    </div>
  )
}

function IsiBeranda({ login }) {
  const fetcher = useCallback(() => Promise.all([api.getBuah(), api.getInsight('large')]), [])
  const { data, loading, error, muatUlang } = useMuatData(fetcher)

  if (loading)
    return (
      <div className="kartu relative z-10 !-mt-24 flex items-center gap-3 text-tinta-700">
        <Spinner /> Memuat data buah…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const [daftarBuah, insight] = data

  return (
    <>
      <PilihanBuah daftarBuah={daftarBuah} cupPerKg={insight.cup_per_kg} />
      <BuahHemat login={login} />
    </>
  )
}

/** Kartu buah yang terus bergerak ke samping (berhenti saat disorot mouse). */
function PilihanBuah({ daftarBuah, cupPerKg }) {
  const cupKg = Object.fromEntries(cupPerKg.map((b) => [b.buah_id, b.nilai]))
  // Daftar ditulis dua kali supaya geraknya menyambung tanpa jeda
  const isi = [...daftarBuah, ...daftarBuah]

  return (
    <section id="pilihan-buah" className="kartu relative z-10 !-mt-24 scroll-mt-28 overflow-hidden">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-3xl text-tinta-900 sm:text-4xl">Pilihan Buah</h2>
          <p className="text-tinta-700">{daftarBuah.length} jenis buah segar yang bisa dihitung di Sejuzz.</p>
        </div>
        <span className="text-xs font-semibold text-tinta-700/70">Angka = cup Large dari 1 kg buah</span>
      </div>

      <div className="group -mx-5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] motion-reduce:overflow-x-auto sm:-mx-6">
        <ul className="flex w-max animate-geser py-2 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {isi.map((b, i) => (
            <li key={`${b.id}-${i}`} aria-hidden={i >= daftarBuah.length} className="mr-4 shrink-0">
              <div className="flex w-36 flex-col items-center gap-2 rounded-2xl border border-garis bg-white px-3 py-4 text-center transition hover:-translate-y-1 hover:shadow-lembut sm:w-40">
                <GambarBuah nama={b.nama} className="h-20 w-20 sm:h-24 sm:w-24" />
                <span className="font-extrabold leading-tight text-tinta-900">{b.nama}</span>
                {cupKg[b.id] != null && (
                  <span className="rounded-full bg-krem px-2.5 py-0.5 text-xs font-bold text-tinta-700">
                    ± {fmt(cupKg[b.id])} cup/kg
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Buah dengan cup TERBANYAK & TERSEDIKIT per kg */
function BuahHemat({ login }) {
  const [cup, setCup] = useState('large')

  return (
    <section id="buah-hemat" className="kartu scroll-mt-28">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl text-tinta-900">Buah Paling Hemat & Paling Boros</h2>
          <p className="text-sm text-tinta-700">Berapa cup jus dari 1 kg buah. Makin banyak cup, makin hemat.</p>
        </div>
        <div className="flex gap-1 rounded-full bg-krem p-1" role="group" aria-label="Ukuran cup">
          {UKURAN_CUP.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setCup(u.id)}
              aria-pressed={cup === u.id}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                cup === u.id ? 'bg-brand-500 text-white' : 'text-tinta-700 hover:bg-brand-100'
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>

      <DaftarHemat key={cup} cup={cup} />

      <div className="mt-5 border-t border-garis pt-4 text-right">
        <Link to={login ? '/insight' : '/'} state={login ? undefined : { masuk: true, dari: '/insight' }} className="text-sm font-extrabold text-brand-500 hover:underline">
          {login ? 'Lihat insight lengkap →' : 'Masuk untuk melihat insight lengkap →'}
        </Link>
      </div>
    </section>
  )
}

function DaftarHemat({ cup }) {
  const fetcher = useCallback(() => api.getInsight(cup), [cup])
  const { data, loading, error, muatUlang } = useMuatData(fetcher)

  if (loading)
    return (
      <div className="flex items-center gap-3 py-8 text-tinta-700">
        <Spinner /> Menghitung…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const semua = data.cup_per_kg
  const terbanyak = semua.slice(0, 3)
  const tersedikit = semua.slice(-3).reverse()
  const maks = semua[0]?.nilai || 1

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <KolomHemat judul="Cup terbanyak per kg" ket="Paling hemat" daftar={terbanyak} maks={maks} utama />
      <KolomHemat judul="Cup tersedikit per kg" ket="Paling boros" daftar={tersedikit} maks={maks} />
    </div>
  )
}

function KolomHemat({ judul, ket, daftar, maks, utama = false }) {
  return (
    <div className={`rounded-2xl p-4 ${utama ? 'bg-oranye-500/10' : 'bg-krem'}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm font-extrabold uppercase tracking-wide text-tinta-900">{judul}</p>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            utama ? 'bg-oranye-500 text-kayu-tua' : 'bg-brand-100 text-brand-600'
          }`}
        >
          {ket}
        </span>
      </div>
      <ol className="space-y-3">
        {daftar.map((b, i) => (
          <li key={b.buah_id} className="flex items-center gap-3">
            <span className="w-4 text-center font-display font-semibold text-tinta-700">{i + 1}</span>
            <GambarBuah nama={b.nama} className={i === 0 ? 'h-14 w-14 shadow-lembut' : 'h-11 w-11'} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className={`truncate font-extrabold ${i === 0 ? 'text-lg' : ''}`}>{b.nama}</span>
                <span className="whitespace-nowrap text-sm text-tinta-700">
                  <b className={`font-display text-xl font-semibold ${utama ? 'text-brand-500' : 'text-tinta-900'}`}>
                    {fmt(b.nilai)}
                  </b>{' '}
                  cup/kg
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white">
                <div
                  className={`h-full rounded-full ${utama ? 'bg-oranye-500' : 'bg-brand-500/50'}`}
                  style={{ width: `${(b.nilai / maks) * 100}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

const LANGKAH = [
  { judul: 'Buka Hitung Jus', isi: 'Pilih Buah Satuan untuk satu jenis buah, atau Buah Kombinasi untuk dua buah dalam satu cup.' },
  { judul: 'Pilih buah & isi jumlahnya', isi: 'Isi berat dalam kg (contoh 2,5) atau jumlah buah utuh. Untuk kombinasi, atur juga porsinya.' },
  { judul: 'Pilih ukuran cup', isi: 'Small (12 oz) atau Large (16 oz), lalu tekan Hitung estimasi.' },
  { judul: 'Lihat hasilnya', isi: 'Muncul jumlah cup, berat isi & kulit, dan sisa buah. Mau tahu butuh berapa buah untuk sekian cup? Pakai Target Cup.' },
]

/** Panduan singkat untuk karyawan & owner */
function CaraPakai() {
  return (
    <section id="cara-pakai" className="kartu scroll-mt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-3xl text-tinta-900">Cara Pakai</h2>
          <p className="text-tinta-700">Kalkulator bisa langsung dipakai tanpa login.</p>
        </div>
        <Link to="/hitung" className="btn btn-primary px-6 py-3">
          Mulai Hitung Jus
        </Link>
      </div>
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LANGKAH.map((l, i) => (
          <li key={l.judul} className="rounded-2xl bg-krem p-4">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 font-display text-lg font-semibold text-white">
              {i + 1}
            </span>
            <p className="mt-3 font-extrabold text-tinta-900">{l.judul}</p>
            <p className="mt-1 text-sm text-tinta-700">{l.isi}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-tinta-700">
        <b>Owner</b> bisa masuk untuk mengatur takaran per cup, kehilangan produksi, serta melihat riwayat dan insight buah.
      </p>
    </section>
  )
}

/** Ulasan pelanggan (6 terbaru, 2 baris) — data dari backend, sentimen dianalisis AI */
function UlasanPelanggan() {
  const { data, loading, error, muatUlang } = useMuatData(api.getUlasan)
  const enam = (data ?? []).slice(0, 6)

  return (
    <section id="ulasan" className="scroll-mt-28 pt-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-mint-300/40 bg-white/10 px-4 py-1.5 text-sm font-bold text-mint-300 backdrop-blur">
            Ulasan Pelanggan
          </span>
          <h2 className="mt-3 text-4xl text-white sm:text-5xl">Apa kata mereka?</h2>
          <p className="mt-1 text-mint-300/90">Setiap ulasan dianalisis AI: positif atau negatif.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/ulasan#tulis" className="btn bg-oranye-500 px-5 py-3 text-sm text-kayu-tua hover:bg-kayu-terang">
            Tulis ulasan
          </Link>
          <Link to="/ulasan" className="btn border-2 border-white/80 px-5 py-3 text-sm text-white hover:bg-white/10">
            Selengkapnya →
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-3 py-8 text-mint-300">
          <Spinner /> Memuat ulasan…
        </div>
      ) : error ? (
        <Alert type="error" onRetry={muatUlang}>{error}</Alert>
      ) : enam.length === 0 ? (
        <div className="kartu py-10 text-center">
          <p className="font-bold text-tinta-900">Belum ada ulasan.</p>
          <p className="mt-1 text-sm text-tinta-700">Jadilah yang pertama memberi ulasan untuk jus Sejuzz.</p>
          <Link to="/ulasan#tulis" className="btn btn-primary mt-4 px-6 py-3 text-sm">
            Tulis ulasan
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enam.map((u) => (
            <KartuUlasan key={u.id} ulasan={u} />
          ))}
        </ul>
      )}
    </section>
  )
}

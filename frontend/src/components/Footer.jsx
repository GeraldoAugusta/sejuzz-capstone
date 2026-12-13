import { Link, useLocation, useNavigate } from 'react-router-dom'
import Ikon from './Ikon'
import { INFO_SEJUZZ as info } from '../utils/kontenBeranda'

const FITUR = [
  { to: '/hitung', label: 'Hitung buah satuan' },
  { to: '/hitung?jenis=kombinasi', label: 'Hitung buah kombinasi' },
  { to: '/hitung?mode=target', label: 'Target cup → kebutuhan buah' },
  { to: '/takaran', label: 'Takaran buah' },
  { to: '/riwayat', label: 'Riwayat hitung' },
  { to: '/insight', label: 'Insight buah' },
]

const BAGIAN_BERANDA = [
  { id: 'pilihan-buah', label: 'Pilihan buah' },
  { id: 'buah-hemat', label: 'Buah paling hemat' },
  { id: 'cara-pakai', label: 'Cara pakai' },
  { id: 'ulasan', label: 'Ulasan pelanggan' },
  { id: 'faq', label: 'Pertanyaan umum (FAQ)' },
  { id: 'dasbor', label: 'Dasbor data' },
]

const linkWa = (nomor) => `https://wa.me/${nomor.replace(/\D/g, '').replace(/^0/, '62')}`

/** Informasi Sejuzz — paling bawah di setiap halaman. Isinya diatur di utils/kontenBeranda.js */
export default function Footer() {
  const location = useLocation()
  const navigate = useNavigate()

  // Ke bagian tertentu di Beranda (pindah ke Beranda dulu kalau sedang di halaman lain)
  function keBagian(id) {
    const geser = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    if (location.pathname === '/') return geser()
    navigate('/')
    setTimeout(geser, 700)
  }

  const kontak = [
    info.alamat && { ikon: 'lokasi', teks: info.alamat },
    info.jamBuka && { ikon: 'riwayat', teks: info.jamBuka },
    info.email && { ikon: 'email', teks: info.email, href: `mailto:${info.email}` },
  ].filter(Boolean)

  return (
    <footer className="mt-16 bg-[#1c110a] pb-24 text-mint-300/75 lg:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        {/* identitas */}
        <div>
          <div className="flex items-center gap-3">
            <img src="/logo-sejuzz.png" alt="" className="h-16 w-16 rounded-full" />
            <span className="font-display text-4xl font-semibold">
              <span className="text-kayu-terang">Se</span>
              <span className="text-oranye-500">juzz</span>
            </span>
          </div>
          <p className="mt-4 max-w-xs leading-relaxed">{info.tagline}</p>
          {kontak.length > 0 && (
            <ul className="mt-6 space-y-3">
              {kontak.map((k) => (
                <li key={k.ikon} className="flex gap-3">
                  <Ikon nama={k.ikon} className="mt-0.5 h-5 w-5 shrink-0 text-oranye-500" />
                  {k.href ? (
                    <a href={k.href} className="hover:text-white">
                      {k.teks}
                    </a>
                  ) : (
                    <span>{k.teks}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <KolomLink judul="Fitur">
          {FITUR.map((f) => (
            <li key={f.to}>
              <Link to={f.to} className="hover:text-white">
                {f.label}
              </Link>
            </li>
          ))}
        </KolomLink>

        <KolomLink judul="Informasi">
          {BAGIAN_BERANDA.map((b) => (
            <li key={b.id}>
              <button type="button" onClick={() => keBagian(b.id)} className="hover:text-white">
                {b.label}
              </button>
            </li>
          ))}
        </KolomLink>

        <KolomLink judul="Layanan Bantuan">
          {info.whatsapp ? (
            <li>
              <a href={linkWa(info.whatsapp)} target="_blank" rel="noreferrer" className="group block">
                <span className="flex items-center gap-2 font-bold text-white">
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-mint-300/40">
                    <Ikon nama="telepon" className="h-4 w-4" />
                  </span>
                  WhatsApp Kami
                </span>
                <span className="mt-2 block font-display text-2xl font-semibold text-oranye-500 group-hover:text-kayu-terang">
                  {info.whatsapp}
                </span>
              </a>
            </li>
          ) : (
            <li>Hubungi owner Sejuzz di kedai.</li>
          )}
          <li>
            <button type="button" onClick={() => keBagian('faq')} className="font-bold text-white hover:text-oranye-500">
              Bantuan / FAQ →
            </button>
          </li>
          <li>Lupa password? Hubungi tim pengembang Sejuzz.</li>
        </KolomLink>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="flex flex-col gap-4 border-t border-mint-300/15 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-white">© {new Date().getFullYear()} Sejuzz. Dibuat oleh Tim Asah A26-CS002.</p>
            <p className="mt-1 text-xs text-mint-300/60">
              Hasil adalah estimasi berdasarkan takaran rata-rata. Hasil nyata bisa sedikit berbeda tergantung kondisi buah.
            </p>
          </div>
          {(info.instagram || info.tiktok) && (
            <div className="flex items-center gap-4">
              <span className="font-bold text-white">Ikuti kami</span>
              {info.instagram && <IkonSosmed href={info.instagram} label="Instagram" d={INSTAGRAM} />}
              {info.tiktok && <IkonSosmed href={info.tiktok} label="TikTok" d={TIKTOK} />}
            </div>
          )}
        </div>
      </div>
    </footer>
  )
}

function KolomLink({ judul, children }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-white">{judul}</h2>
      <ul className="mt-5 space-y-3.5">{children}</ul>
    </div>
  )
}

function IkonSosmed({ href, label, d }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="text-white hover:text-oranye-500">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
        <path d={d} />
      </svg>
    </a>
  )
}

const INSTAGRAM =
  'M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 4.7a5.1 5.1 0 100 10.2 5.1 5.1 0 000-10.2zm0 8.4a3.3 3.3 0 110-6.6 3.3 3.3 0 010 6.6zm5.3-9.8a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z'
const TIKTOK =
  'M16.6 5.8A4.3 4.3 0 0115.5 3h-3.1v12.4a2.6 2.6 0 11-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 104.9 5.7V9.1a7.3 7.3 0 004.3 1.4V7.4a4.3 4.3 0 01-3.2-1.6z'

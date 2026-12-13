import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import { FormUlasan, KartuUlasan } from '../components/Ulasan'

const FILTER = [
  { id: 'semua', label: 'Semua' },
  { id: 'positif', label: '😊 Positif' },
  { id: 'negatif', label: '😞 Negatif' },
]

/** Halaman semua ulasan pelanggan + rekap sentimen + formulir tulis ulasan (bebas, tanpa login) */
export default function Ulasan() {
  const location = useLocation()
  const { data, setData, loading, error, muatUlang } = useMuatData(api.getUlasan)
  const [filter, setFilter] = useState('semua')

  // /ulasan#tulis → langsung gulir ke formulir
  useEffect(() => {
    if (location.hash !== '#tulis') return
    const t = setTimeout(() => document.getElementById('tulis')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300)
    return () => clearTimeout(t)
  }, [location.hash])

  const semua = data ?? []
  const jumlah = (s) => semua.filter((u) => u.sentimen === s).length
  const total = semua.length
  const persenPositif = total ? Math.round((jumlah('positif') / total) * 100) : 0
  const daftar = filter === 'semua' ? semua : semua.filter((u) => u.sentimen === filter)

  return (
    <div className="space-y-6">
      {/* Rekap sentimen */}
      {total > 0 && (
        <section className="grid grid-cols-3 gap-3 sm:gap-4">
          <Rekap judul="Total ulasan" nilai={total} />
          <Rekap judul="😊 Positif" nilai={jumlah('positif')} ket={`${persenPositif}%`} warna="text-emerald-700" />
          <Rekap judul="😞 Negatif" nilai={jumlah('negatif')} ket={`${total ? 100 - persenPositif : 0}%`} warna="text-merah-600" />
        </section>
      )}

      <div id="tulis" className="scroll-mt-28">
        <FormUlasan onTerkirim={(u) => setData((d) => [u, ...(d ?? [])])} />
      </div>

      <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 shadow-sm sm:w-fit" role="group" aria-label="Filter sentimen">
        {FILTER.map((f) => (
          <button
            key={f.id}
            type="button"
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

      {loading ? (
        <div className="flex items-center gap-3 py-12 text-mint-300">
          <Spinner /> Memuat ulasan…
        </div>
      ) : error ? (
        <Alert type="error" onRetry={muatUlang}>{error}</Alert>
      ) : daftar.length === 0 ? (
        <div className="kartu py-10 text-center">
          <p className="font-bold text-tinta-900">
            {total === 0 ? 'Belum ada ulasan.' : 'Tidak ada ulasan untuk filter ini.'}
          </p>
          {total === 0 && <p className="mt-1 text-sm text-tinta-700">Tulis ulasan pertama lewat formulir di atas.</p>}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {daftar.map((u) => (
            <KartuUlasan key={u.id} ulasan={u} />
          ))}
        </ul>
      )}
    </div>
  )
}

function Rekap({ judul, nilai, ket, warna = 'text-tinta-900' }) {
  return (
    <div className="kartu !p-4 text-center sm:!p-5">
      <p className="text-xs font-bold text-tinta-700 sm:text-sm">{judul}</p>
      <p className={`mt-1 font-display text-3xl font-semibold sm:text-4xl ${warna}`}>{nilai}</p>
      {ket && <p className="text-xs font-semibold text-tinta-700">{ket}</p>}
    </div>
  )
}

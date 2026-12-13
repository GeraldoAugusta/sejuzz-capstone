import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import { UKURAN_CUP } from '../utils/mockData'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import GambarBuah from '../components/GambarBuah'

const fmt = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 })

export default function Insight() {
  const [cup, setCup] = useState('large')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-mint-300">Ukuran cup:</span>
        <div className="flex gap-1 rounded-full bg-white p-1 shadow-sm" role="group" aria-label="Ukuran cup">
          {UKURAN_CUP.map((u) => (
            <button
              key={u.id}
              onClick={() => setCup(u.id)}
              aria-pressed={cup === u.id}
              className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${
                cup === u.id ? 'bg-brand-500 text-white' : 'text-tinta-700 hover:bg-brand-100'
              }`}
            >
              {u.label} <span className="font-semibold opacity-75">{u.volume}</span>
            </button>
          ))}
        </div>
      </div>

      {/* key={cup} → isi dimuat ulang setiap ukuran cup diganti */}
      <IsiInsight key={cup} cup={cup} />

      <DataBuahDS />
    </div>
  )
}

function IsiInsight({ cup }) {
  const fetcher = useCallback(() => api.getInsight(cup), [cup])
  const { data, loading, error, muatUlang } = useMuatData(fetcher)

  if (loading)
    return (
      <div className="flex items-center gap-3 py-16 text-mint-300">
        <Spinner /> Menghitung insight…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const { cup_per_kg, cup_per_buah, paling_sering_dihitung, total_riwayat } = data
  const maxKg = cup_per_kg[0]?.nilai || 1
  const maxSering = paling_sering_dihitung[0]?.jumlah_hitung || 1

  return (
    <>
      {/* ===== Sorotan ===== */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Sorotan judul="Cup terbanyak per kg" data={cup_per_kg[0]} satuan="cup / kg" utama />
        <Sorotan judul="Cup tersedikit per kg" data={cup_per_kg.at(-1)} satuan="cup / kg" />
        <Sorotan judul="Cup terbanyak per buah" data={cup_per_buah[0]} satuan="cup / buah" utama />
        <Sorotan judul="Cup tersedikit per buah" data={cup_per_buah.at(-1)} satuan="cup / buah" />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        {/* ===== Paling sering dihitung ===== */}
        <section className="kartu">
          <h2 className="text-2xl text-tinta-900">Paling Sering Dihitung</h2>
          <p className="mb-5 text-sm text-tinta-700">Dari {fmt(total_riwayat)} riwayat hitung</p>

          {paling_sering_dihitung.length === 0 ? (
            <div className="rounded-2xl bg-krem px-4 py-8 text-center text-sm text-tinta-700">
              Belum ada riwayat.{' '}
              <Link to="/hitung" className="font-extrabold text-brand-500 hover:underline">
                Mulai menghitung
              </Link>{' '}
              supaya data ini terisi.
            </div>
          ) : (
            <ol className="space-y-4">
              {paling_sering_dihitung.map((b, i) => (
                <li key={b.buah_id} className="flex items-center gap-3">
                  <span className="w-5 text-center font-display font-semibold text-lg text-tinta-700">{i + 1}</span>
                  <GambarBuah nama={b.nama} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex justify-between gap-2 text-sm">
                      <span className="truncate font-extrabold">{b.nama}</span>
                      <span className="font-bold text-tinta-700">{fmt(b.jumlah_hitung)}×</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-mint-100">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${(b.jumlah_hitung / maxSering) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* ===== Cup per kg semua buah ===== */}
        <section className="kartu">
          <h2 className="text-2xl text-tinta-900">Cup per Kg — Semua Buah</h2>
          <p className="mb-5 text-sm text-tinta-700">Makin panjang, makin hemat: 1 kg buah menghasilkan lebih banyak cup.</p>
          <ul className="space-y-2.5">
            {cup_per_kg.map((b) => (
              <li key={b.buah_id} className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm sm:grid-cols-[9rem_1fr_3rem]">
                <span className="flex items-center gap-2 truncate font-bold">
                  <GambarBuah nama={b.nama} className="h-6 w-6" />
                  <span className="truncate">{b.nama}</span>
                </span>
                <div className="h-3 overflow-hidden rounded-full bg-mint-100">
                  <div className="h-full rounded-full bg-brand-500/80" style={{ width: `${(b.nilai / maxKg) * 100}%` }} />
                </div>
                <span className="text-right font-extrabold tabular-nums">{fmt(b.nilai)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="rounded-2xl bg-white/60 px-4 py-3 text-xs text-tinta-700">
        <b>Cara baca:</b> cup per kg = 1.000 g × bagian buah yang terpakai ÷ takaran per cup. Cup per buah memakai berat
        rata-rata 1 buah, jadi buah besar (semangka, nanas) wajar selalu paling banyak. Untuk membandingkan buah mana yang
        paling hemat, lebih adil pakai <b>cup per kg</b>. Buah tanpa berat rata-rata (Mix Berry) tidak ikut dihitung per buah.
      </p>
    </>
  )
}

function Sorotan({ judul, data, satuan, utama = false }) {
  if (!data) return null
  return (
    <div className={`kartu flex flex-col gap-3 !p-4 sm:!p-5 ${utama ? 'ring-2 ring-brand-500/30' : ''}`}>
      <p className="text-xs font-extrabold uppercase tracking-wide text-tinta-700">{judul}</p>
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        <GambarBuah nama={data.nama} className="h-12 w-12 sm:h-14 sm:w-14" />
        <div className="min-w-0">
          <p className="break-words text-lg font-extrabold leading-tight text-tinta-900">{data.nama}</p>
          <p className="whitespace-nowrap text-sm text-tinta-700">
            <span className={`font-display font-semibold text-2xl ${utama ? 'text-brand-500' : 'text-tinta-900'}`}>{fmt(data.nilai)}</span>{' '}
            {satuan}
          </p>
        </div>
      </div>
    </div>
  )
}

const LABEL_SUMBER = { dataset_ds: 'Dataset DS', asumsi_tim: 'Asumsi tim' }

/** Hasil olah data tim Data Science yang dipakai semua perhitungan (dari tabel takaran_buah). */
function DataBuahDS() {
  const { data, loading, error, muatUlang } = useMuatData(api.getBuah)

  if (loading)
    return (
      <div className="flex items-center gap-3 py-8 text-mint-300">
        <Spinner /> Memuat data buah…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const urut = [...data].sort((a, b) => b.rendemen - a.rendemen)

  return (
    <section className="kartu">
      <h2 className="text-2xl text-tinta-900">Data Buah dari Tim Data Science</h2>
      <p className="mb-5 text-sm text-tinta-700">
        Angka yang dipakai semua perhitungan. <b>Bagian terpakai</b> = rata-rata berat daging buah ÷ berat buah utuh dari
        sampel timbangan; sisanya kulit, biji, dan bagian yang dibuang.
      </p>

      <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-b border-garis text-left text-xs font-bold uppercase tracking-wide text-tinta-700/70">
              <th className="py-2 pr-3">Buah</th>
              <th className="py-2 pr-3">Bagian terpakai</th>
              <th className="py-2 pr-3 text-right">Berat rata-rata</th>
              <th className="py-2 pr-3 text-right">Sampel</th>
              <th className="py-2">Sumber</th>
            </tr>
          </thead>
          <tbody>
            {urut.map((b) => (
              <tr key={b.id} className="border-b border-garis/60 last:border-0">
                <td className="py-2 pr-3">
                  <span className="flex items-center gap-2 font-bold">
                    <GambarBuah nama={b.nama} className="h-7 w-7" />
                    {b.nama}
                  </span>
                </td>
                <td className="py-2 pr-3">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-20 overflow-hidden rounded-full bg-mint-100">
                      <span className="block h-full rounded-full bg-oranye-500" style={{ width: `${b.rendemen * 100}%` }} />
                    </span>
                    <b className="tabular-nums">{fmt(b.rendemen * 100)}%</b>
                  </span>
                </td>
                <td className="py-2 pr-3 text-right tabular-nums">{b.berat_rata_g ? `${fmt(b.berat_rata_g)} g` : '–'}</td>
                <td className="py-2 pr-3 text-right tabular-nums">{b.jumlah_sampel || '–'}</td>
                <td className="py-2 text-tinta-700">{LABEL_SUMBER[b.sumber_data] ?? b.sumber_data ?? '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-tinta-700">
        Sumber: dataset timbangan buah tim Data Science (data_buah_gabungan.csv, 100 sampel per buah). Sampel di dataset
        ini berlabel <b>simulasi</b> oleh tim DS. Mix Berry memakai asumsi tim karena belum ada sampelnya.
      </p>
    </section>
  )
}

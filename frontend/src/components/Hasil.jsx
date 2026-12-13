import { angka, gram } from '../utils/format'
import { UKURAN_CUP } from '../utils/mockData'
import GambarBuah from './GambarBuah'

const labelCup = (id) => UKURAN_CUP.find((u) => u.id === id)?.label ?? id
const persen = (bagian, total) => Math.round((bagian / total) * 100)

function AngkaCup({ jumlah, ukuran }) {
  return (
    <div className="flex items-end gap-2">
      <span className="font-display text-7xl font-semibold leading-none tracking-tight text-tinta-900 tabular-nums">
        {angka(jumlah)}
      </span>
      <span className="pb-2 text-lg font-semibold text-tinta-700">cup {labelCup(ukuran)}</span>
    </div>
  )
}

/** Tiga kotak: berat total, berat isi (daging), berat kulit & biji — ditampilkan terpisah */
function RincianBerat({ total, isi, kulit, kecil = false }) {
  const kotak = [
    { label: 'Berat total', nilai: gram(total), ket: 'buah utuh', gaya: 'bg-krem text-tinta-900' },
    { label: 'Berat isi', nilai: gram(isi), ket: `${persen(isi, total)}% daging buah`, gaya: 'bg-oranye-500/10 text-tinta-900' },
    { label: 'Berat kulit & biji', nilai: gram(kulit), ket: `${persen(kulit, total)}% terbuang`, gaya: 'bg-krem text-tinta-900' },
  ]
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {kotak.map((k) => (
          <div key={k.label} className={`rounded-2xl ${kecil ? 'px-2.5 py-2' : 'px-3 py-3'} ${k.gaya}`}>
            <p className="text-[11px] font-semibold leading-tight text-tinta-700">{k.label}</p>
            <p className={`mt-1 font-display font-semibold tabular-nums ${kecil ? 'text-base' : 'text-xl'}`}>{k.nilai}</p>
            <p className="text-[11px] text-tinta-700">{k.ket}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-garis" aria-hidden>
        <div className="bg-oranye-500" style={{ width: `${persen(isi, total)}%` }} />
      </div>
    </div>
  )
}

/** Catatan dari AI backend (aiInsight) + keterangan dihitung oleh model AI / rumus cadangan. */
function CatatanAI({ hasil }) {
  if (!hasil.catatan_ai && !hasil.dihitung_oleh) return null
  const cadangan = /fallback|lokal|local/i.test(hasil.dihitung_oleh ?? '')
  return (
    <div className="rounded-2xl border border-oranye-500/30 bg-oranye-500/10 px-4 py-3 text-sm text-tinta-900">
      <p className="mb-1 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-tinta-700">
        Catatan AI
        {hasil.dihitung_oleh && (
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold normal-case tracking-normal text-tinta-700">
            {cadangan ? 'dihitung dengan rumus cadangan' : `dihitung oleh ${hasil.dihitung_oleh}`}
          </span>
        )}
      </p>
      {hasil.catatan_ai && <p className="whitespace-pre-line leading-relaxed">{hasil.catatan_ai}</p>}
    </div>
  )
}

function Baris({ label, nilai, tegas }) {
  return (
    <div className="flex justify-between gap-4 py-2.5 text-sm">
      <dt className="text-tinta-700">{label}</dt>
      <dd className={tegas ? 'font-bold text-brand-500' : 'font-semibold'}>{nilai}</dd>
    </div>
  )
}

export function HasilSatu({ hasil }) {
  const terpakai = hasil.jumlah_cup * hasil.takaran_per_cup_g
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <GambarBuah nama={hasil.nama} className="h-20 w-20 shadow-lembut" />
        <div>
          <p className="mb-1 text-sm font-semibold text-tinta-700">Estimasi dari {hasil.nama}</p>
          <AngkaCup jumlah={hasil.jumlah_cup} ukuran={hasil.ukuran_cup} />
          {hasil.rentang && hasil.rentang.min !== hasil.rentang.max && (
            <p className="mt-1.5 text-sm font-semibold text-tinta-700">
              Kisaran {angka(hasil.rentang.min)}–{angka(hasil.rentang.max)} cup
              <span className="font-normal"> (tergantung kondisi buah)</span>
            </p>
          )}
        </div>
      </div>

      <RincianBerat total={hasil.berat_total_g} isi={hasil.berat_isi_g} kulit={hasil.berat_kulit_g} />

      <dl className="divide-y divide-garis">
        {hasil.berat_hilang_g > 0 && (
          <Baris
            label={`Hilang di blender/saringan (${angka(hasil.kehilangan_persen)}%)`}
            nilai={`− ${gram(hasil.berat_hilang_g)}`}
          />
        )}
        <Baris label="Takaran per cup" nilai={gram(hasil.takaran_per_cup_g)} />
        <Baris label="Isi terpakai untuk jus" nilai={gram(terpakai)} />
        <Baris label="Sisa buah (isi)" nilai={gram(hasil.sisa_isi_g)} tegas />
      </dl>

      {hasil.jumlah_cup === 0 && (
        <p className="rounded-xl bg-brand-100 px-4 py-3 text-sm font-medium text-brand-600">
          Buah belum cukup untuk 1 cup. Butuh isi minimal {gram(hasil.takaran_per_cup_g)}.
        </p>
      )}

      <CatatanAI hasil={hasil} />
    </div>
  )
}

export function HasilKombinasi({ hasil }) {
  const [a, b] = hasil.rincian
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="flex shrink-0 -space-x-5">
          {hasil.rincian.map((r) => (
            <GambarBuah key={r.buah_id} nama={r.nama} className="h-16 w-16 shadow-lembut ring-2 ring-white" />
          ))}
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold text-tinta-700">{hasil.nama}</p>
          <AngkaCup jumlah={hasil.jumlah_cup} ukuran={hasil.ukuran_cup} />
        </div>
      </div>

      <div className="rounded-2xl bg-krem px-4 py-3">
        <p className="text-sm text-tinta-700">
          <b className="text-tinta-900">{angka(a.jumlah_cup)} cup</b> dari {a.nama} +{' '}
          <b className="text-tinta-900">{angka(b.jumlah_cup)} cup</b> dari {b.nama}
        </p>
        <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-white" aria-hidden>
          <span className="bg-oranye-500" style={{ width: `${a.porsi_persen}%` }} />
          <span className="bg-brand-500/60" style={{ width: `${b.porsi_persen}%` }} />
        </div>
        <p className="mt-1 flex justify-between text-xs font-semibold text-tinta-700">
          <span>Porsi {a.nama} {a.porsi_persen}%</span>
          <span>{b.nama} {b.porsi_persen}%</span>
        </p>
      </div>

      <ul className="space-y-3">
        {hasil.rincian.map((r) => (
          <li key={r.buah_id} className="rounded-2xl border border-garis p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2.5 font-bold">
                <GambarBuah nama={r.nama} className="h-10 w-10" />
                <span>
                  {r.nama}
                  <span className="block text-xs font-semibold text-tinta-700">{angka(r.jumlah_cup)} cup</span>
                </span>
              </span>
              <span className="text-right">
                <span className="block text-[11px] font-semibold text-tinta-700">Sisa isi</span>
                <span className="font-display text-xl font-semibold tabular-nums">{gram(r.sisa_isi_g)}</span>
              </span>
            </div>
            <RincianBerat total={r.berat_total_g} isi={r.berat_isi_g} kulit={r.berat_kulit_g} kecil />
            <p className="mt-2 text-xs text-tinta-700">
              {r.berat_hilang_g > 0 && `Hilang di blender ${gram(r.berat_hilang_g)} · `}
              Takaran {gram(r.takaran_per_cup_g)} per cup
            </p>
          </li>
        ))}
      </ul>

      <CatatanAI hasil={hasil} />
    </div>
  )
}

/** Hasil mode "Target cup": mau X cup → butuh berapa buah */
export function HasilKebutuhan({ hasil }) {
  const kg = hasil.berat_utuh_g / 1000
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <GambarBuah nama={hasil.nama} className="h-20 w-20 shadow-lembut" />
        <div>
          <p className="mb-1 text-sm font-semibold text-tinta-700">
            Untuk {angka(hasil.target_cup)} cup {labelCup(hasil.ukuran_cup)} butuh
          </p>
          <div className="flex items-end gap-2">
            <span className="font-display text-7xl font-semibold leading-none tracking-tight text-tinta-900 tabular-nums">
              {kg.toLocaleString('id-ID', { maximumFractionDigits: 1 })}
            </span>
            <span className="pb-2 text-lg font-semibold text-tinta-700">kg {hasil.nama.toLowerCase()}</span>
          </div>
        </div>
      </div>

      {hasil.perkiraan_jumlah_buah && (
        <p className="rounded-2xl bg-brand-100 px-4 py-3 text-sm text-tinta-900">
          Kira-kira <b className="text-brand-600">{angka(hasil.perkiraan_jumlah_buah)} buah</b> {hasil.nama.toLowerCase()} utuh
          (berat rata-rata per buah).
        </p>
      )}

      <RincianBerat
        total={hasil.berat_utuh_g}
        isi={hasil.berat_utuh_g - hasil.berat_kulit_g}
        kulit={hasil.berat_kulit_g}
      />

      <dl className="divide-y divide-garis">
        <Baris label="Takaran per cup" nilai={gram(hasil.takaran_per_cup_g)} />
        <Baris label={`Daging dibutuhkan (${angka(hasil.target_cup)} × ${gram(hasil.takaran_per_cup_g)})`} nilai={gram(hasil.daging_dibutuhkan_g)} />
        {hasil.berat_hilang_g > 0 && (
          <Baris label={`Cadangan hilang di blender (${angka(hasil.kehilangan_persen)}%)`} nilai={gram(hasil.berat_hilang_g)} />
        )}
        <Baris label="Total buah utuh yang perlu disiapkan" nilai={gram(hasil.berat_utuh_g)} tegas />
      </dl>

      <CatatanAI hasil={hasil} />
    </div>
  )
}

export function HasilKosong({ teks }) {
  return (
    <div className="flex h-full min-h-56 flex-col items-center justify-center gap-4 text-center text-tinta-700">
      <div className="flex -space-x-4" aria-hidden>
        <GambarBuah nama="Pepaya" className="h-16 w-16 shadow-lembut" />
        <GambarBuah nama="Jeruk" className="h-16 w-16 shadow-lembut" />
        <GambarBuah nama="Stroberi" className="h-16 w-16 shadow-lembut" />
      </div>
      <p className="max-w-64 text-sm font-medium">{teks}</p>
    </div>
  )
}
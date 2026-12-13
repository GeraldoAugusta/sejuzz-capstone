import { useState } from 'react'
import { api, pesanError } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import Kartu from '../components/Kartu'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import { useToast } from '../components/Toast'
import KartuKehilangan from '../components/KartuKehilangan'


function InputGram({ value, onChange, label }) {
  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
        className={`w-full rounded-lg border bg-white py-2 pr-7 pl-3 text-right font-semibold tabular-nums outline-none focus:border-tinta-700 focus:ring-2 focus:ring-brand-500/20 ${
          !(Number(value) > 0) ? 'border-merah-600' : 'border-garis'
        }`}
      />
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-xs text-tinta-700/60">
        g
      </span>
    </div>
  )
}

/** Keterangan asal data di bawah nama buah (dari kolom sumber_data & sumber_takaran backend). */
function LabelSumber({ buah }) {
  const label = []
  if (buah.sumber_data === 'dataset_ds')
    label.push({ teks: `yield DS${buah.jumlah_sampel ? ` · ${buah.jumlah_sampel} sampel` : ''}`, gaya: 'text-tinta-700/60' })
  if (buah.sumber_data === 'asumsi_tim') label.push({ teks: 'asumsi tim', gaya: 'text-brand-600' })
  if (buah.sumber_takaran === 'data_contoh') label.push({ teks: 'takaran contoh', gaya: 'text-oranye-500' })
  if (label.length === 0) return null
  return (
    <span className="mt-0.5 flex flex-wrap gap-x-2 text-[10px] font-bold uppercase tracking-wide">
      {label.map((l) => (
        <span key={l.teks} className={l.gaya}>
          {l.teks}
        </span>
      ))}
    </span>
  )
}

function TombolSimpan({ menyimpan, berubah, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={menyimpan || !berubah}
      className="btn btn-primary px-5 py-2.5 text-sm"
    >
      {menyimpan && <Spinner />} {menyimpan ? 'Menyimpan…' : 'Simpan perubahan'}
    </button>
  )
}

export default function Takaran() {
  const { data, setData, loading, error, muatUlang } = useMuatData(api.getBuah)
  const { addToast } = useToast()

  // salinan yang bisa diedit (disimpan sebagai teks supaya input bisa kosong sementara)
  const [formBuah, setFormBuah] = useState([])
  const [status, setStatus] = useState({ bagian: '', tipe: '', pesan: '' })
  const [menyimpan, setMenyimpan] = useState('')

  // Setiap data dari server berubah (selesai dimuat / selesai disimpan), isi ulang form.
  const [sumberForm, setSumberForm] = useState(null)
  if (data && data !== sumberForm) {
    setSumberForm(data)
    setFormBuah(data.map((b) => ({ ...b, s: String(b.takaran.small), l: String(b.takaran.large) })))
  }

  if (loading)
    return (
      <div className="flex items-center gap-3 py-16 text-mint-300">
        <Spinner /> Memuat takaran…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const buahAsli = data

  const buahBerubah = formBuah.some((f, i) => f.s !== String(buahAsli[i].takaran.small) || f.l !== String(buahAsli[i].takaran.large))

  async function simpanBuah() {
    if (formBuah.some((f) => !(Number(f.s) > 0) || !(Number(f.l) > 0))) {
      setStatus({ bagian: 'buah', tipe: 'error', pesan: 'Semua takaran harus diisi dan lebih dari 0 gram.' })
      return
    }
    setMenyimpan('buah')
    setStatus({ bagian: '', tipe: '', pesan: '' })
    try {
      const buahBaru = await api.updateTakaranBuah(
        formBuah.map((f) => ({ buah_id: f.id, small: Number(f.s), large: Number(f.l) })),
      )
      setData(buahBaru)
      addToast('Takaran tersimpan. Perhitungan berikutnya memakai takaran baru.', 'success')
    } catch (err) {
      setStatus({ bagian: 'buah', tipe: 'error', pesan: pesanError(err) })
    } finally {
      setMenyimpan('')
    }
  }

  const ubahBuah = (i, field, v) => setFormBuah((f) => f.map((x, j) => (j === i ? { ...x, [field]: v } : x)))

  return (
    <div className="space-y-5">
      <KartuKehilangan />
      <Kartu>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg">Takaran per buah</h2>
            <p className="text-sm text-tinta-700/80">
              Gram daging buah untuk 1 cup. Buah kombinasi memakai takaran ini sesuai porsinya (mis. 50% → setengahnya).
            </p>
            {buahAsli.some((b) => b.sumber_takaran === 'data_contoh') && (
              <p className="mt-1 text-xs font-semibold text-oranye-500">
                Takaran bertanda “contoh” masih data contoh. Sesuaikan dengan takaran asli Sejuzz lalu simpan.
              </p>
            )}
          </div>
          <TombolSimpan menyimpan={menyimpan === 'buah'} berubah={buahBerubah} onClick={simpanBuah} />
        </div>

        {status.bagian === 'buah' && (
          <div className="mb-4">
            <Alert type={status.tipe}>{status.pesan}</Alert>
          </div>
        )}

        <div className="grid grid-cols-[1fr_5.5rem_5.5rem] items-center gap-x-3 gap-y-2 sm:grid-cols-[1fr_7rem_7rem]">
          <span className="text-xs font-bold tracking-wider text-tinta-700/60 uppercase">Buah</span>
          <span className="text-right text-xs font-bold tracking-wider text-tinta-700/60 uppercase">Small</span>
          <span className="text-right text-xs font-bold tracking-wider text-tinta-700/60 uppercase">Large</span>
          {formBuah.map((b, i) => (
            <div key={b.id} className="contents">
              <span className="flex h-full flex-col justify-center border-t border-garis pt-2 leading-tight font-semibold">
                {b.nama}
                <LabelSumber buah={b} />
              </span>
              <div className="border-t border-garis pt-2">
                <InputGram label={`${b.nama} small`} value={b.s} onChange={(v) => ubahBuah(i, 's', v)} />
              </div>
              <div className="border-t border-garis pt-2">
                <InputGram label={`${b.nama} large`} value={b.l} onChange={(v) => ubahBuah(i, 'l', v)} />
              </div>
            </div>
          ))}
        </div>
      </Kartu>
    </div>
  )
}

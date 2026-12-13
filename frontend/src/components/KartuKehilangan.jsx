import { useState } from 'react'
import { api, pesanError } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import { useToast } from './Toast'
import Alert from './Alert'
import Spinner from './Spinner'

/**
 * Pengaturan "Kehilangan tambahan produksi (%)" — daging buah yang tertinggal di blender/saringan.
 * Dipakai di semua perhitungan (Satu Buah, Kombinasi, Target Cup).
 */
export default function KartuKehilangan() {
  const { data, setData, loading, error, muatUlang } = useMuatData(api.getPengaturan)
  const { addToast } = useToast()
  const [nilai, setNilai] = useState(null) // null = belum diubah, pakai nilai dari server
  const [menyimpan, setMenyimpan] = useState(false)
  const [errorSimpan, setErrorSimpan] = useState('')

  if (loading)
    return (
      <section className="kartu flex items-center gap-3 text-tinta-700">
        <Spinner /> Memuat pengaturan…
      </section>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const tampil = nilai ?? String(data.kehilangan_persen)
  const angkaBaru = Number(tampil.replace(',', '.'))
  const berubah = nilai !== null && angkaBaru !== data.kehilangan_persen

  async function simpan() {
    if (tampil === '' || Number.isNaN(angkaBaru) || angkaBaru < 0 || angkaBaru > 50) {
      setErrorSimpan('Isi angka 0 sampai 50.')
      return
    }
    setMenyimpan(true)
    setErrorSimpan('')
    try {
      const baru = await api.updatePengaturan({ kehilangan_persen: angkaBaru })
      setData(baru)
      setNilai(null)
      addToast('Kehilangan produksi tersimpan. Perhitungan berikutnya ikut berubah.', 'success')
    } catch (err) {
      setErrorSimpan(pesanError(err))
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <section className="kartu">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h2 className="text-lg">Kehilangan produksi</h2>
          <p className="text-sm text-tinta-700">
            Persen daging buah yang tertinggal di blender atau saringan. Isi <b>0</b> kalau belum diukur. Nilai ini
            mengurangi jumlah cup di semua perhitungan.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-28">
            <input
              type="text"
              inputMode="decimal"
              aria-label="Kehilangan produksi dalam persen"
              value={tampil}
              onChange={(e) => {
                setNilai(e.target.value.replace(/[^\d.,]/g, ''))
                setErrorSimpan('')
              }}
              className="input pr-9 text-right text-lg font-semibold"
            />
            <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center font-semibold text-tinta-700/70">
              %
            </span>
          </div>
          <button onClick={simpan} disabled={menyimpan || !berubah} className="btn btn-primary px-5 py-3 text-sm">
            {menyimpan ? <Spinner /> : 'Simpan'}
          </button>
        </div>
      </div>
      {errorSimpan && (
        <div className="mt-3">
          <Alert type="error">{errorSimpan}</Alert>
        </div>
      )}
    </section>
  )
}
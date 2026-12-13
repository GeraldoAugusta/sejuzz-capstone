import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, pesanError } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import { keAngka, validasiNilai } from '../utils/validasi'
import Kartu from '../components/Kartu'
import InputBuah from '../components/InputBuah'
import PilihCup from '../components/PilihCup'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import GambarBuah from '../components/GambarBuah'
import { HasilSatu, HasilKebutuhan, HasilKosong } from '../components/Hasil'

// Dua cara menghitung
const MODE = [
  { id: 'estimasi', label: 'Buah → Cup', ket: 'Punya buah, jadi berapa cup?' },
  { id: 'target', label: 'Target Cup → Buah', ket: 'Mau sekian cup, butuh berapa buah?' },
]

/** Validasi target cup: bilangan bulat 1–1000 */
function validasiTarget(teks) {
  const n = Number(teks)
  if (teks === '') return 'Isi target jumlah cup'
  if (!Number.isInteger(n)) return 'Target cup harus bilangan bulat'
  if (n < 1) return 'Minimal 1 cup'
  if (n > 1000) return 'Maksimal 1.000 cup'
  return ''
}

export default function SatuBuah() {
  const { data: daftarBuah, loading, error, muatUlang } = useMuatData(api.getBuah)

  // Mode disimpan di alamat: /hitung?mode=target langsung membuka "Target Cup → Buah"
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'target' ? 'target' : 'estimasi'
  const setMode = (m) => setParams(m === 'target' ? { mode: 'target' } : {}, { replace: true })
  const [buahId, setBuahId] = useState('')
  const [tipe, setTipe] = useState('berat')
  const [nilai, setNilai] = useState('')
  const [target, setTarget] = useState('')
  const [cup, setCup] = useState('large')
  const [errorField, setErrorField] = useState({})

  const [menghitung, setMenghitung] = useState(false)
  const [hasil, setHasil] = useState(null)
  const [errorHitung, setErrorHitung] = useState('')
  const hasilRef = useRef(null)

  function gantiMode(m) {
    setMode(m)
    setHasil(null)
    setErrorField({})
    setErrorHitung('')
  }

  function gantiBuah(id) {
    setBuahId(id)
    setHasil(null)
    setErrorField((e) => ({ ...e, buah: '' }))
    const b = daftarBuah.find((x) => x.id === Number(id))
    if (b && !b.berat_rata_g) setTipe('berat') // buah tanpa berat rata-rata hanya bisa per kg
  }

  async function hitung(e) {
    e.preventDefault()
    const err = {
      buah: buahId ? '' : 'Pilih jenis buah',
      nilai: mode === 'estimasi' ? validasiNilai(nilai, tipe) : '',
      target: mode === 'target' ? validasiTarget(target) : '',
    }
    setErrorField(err)
    if (err.buah || err.nilai || err.target) return

    setMenghitung(true)
    setErrorHitung('')
    try {
      const res =
        mode === 'estimasi'
          ? await api.hitungSatu({ buah_id: Number(buahId), tipe_input: tipe, nilai: keAngka(nilai), ukuran_cup: cup })
          : await api.hitungKebutuhan({ buah_id: Number(buahId), target_cup: Number(target), ukuran_cup: cup })
      setHasil({ mode, data: res })
      // di HP, gulir ke hasil supaya langsung terlihat
      if (window.innerWidth < 1024) hasilRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setErrorHitung(pesanError(err))
    } finally {
      setMenghitung(false)
    }
  }

  if (loading)
    return (
      <div className="flex items-center gap-3 py-16 text-mint-300">
        <Spinner /> Memuat daftar buah…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  const buahDipilih = daftarBuah.find((b) => b.id === Number(buahId))

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <Kartu>
        {/* ===== Pilihan mode ===== */}
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-krem p-1" role="tablist" aria-label="Cara menghitung">
          {MODE.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => gantiMode(m.id)}
              className={`rounded-xl px-3 py-2.5 text-left transition ${
                mode === m.id ? 'bg-white shadow-lembut' : 'hover:bg-white/60'
              }`}
            >
              <span className={`block text-sm font-bold ${mode === m.id ? 'text-brand-500' : 'text-tinta-900'}`}>{m.label}</span>
              <span className="block text-[11px] leading-tight text-tinta-700">{m.ket}</span>
            </button>
          ))}
        </div>

        <form onSubmit={hitung} className="space-y-6" noValidate>
          {mode === 'estimasi' ? (
            <InputBuah
              idPrefix="satu"
              daftarBuah={daftarBuah}
              buahId={buahId}
              onBuahChange={gantiBuah}
              tipe={tipe}
              onTipeChange={(t) => {
                setTipe(t)
                setErrorField((e) => ({ ...e, nilai: '' }))
              }}
              nilai={nilai}
              onNilaiChange={(v) => {
                setNilai(v)
                setErrorField((e) => ({ ...e, nilai: '' }))
              }}
              error={errorField.nilai}
            />
          ) : (
            <div className="space-y-3">
              {/* pilih buah */}
              <div>
                <label htmlFor="target-buah" className="label">
                  Jenis buah
                </label>
                <div className="flex items-center gap-3">
                  {buahDipilih ? (
                    <GambarBuah nama={buahDipilih.nama} className="h-12 w-12 shadow-lembut" />
                  ) : (
                    <span className="h-12 w-12 shrink-0 rounded-full border-2 border-dashed border-garis" aria-hidden />
                  )}
                  <select id="target-buah" value={buahId} onChange={(e) => gantiBuah(e.target.value)} className="input">
                    <option value="">Pilih buah</option>
                    {daftarBuah.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* target cup */}
              <div>
                <label htmlFor="target-cup" className="label">
                  Target jumlah cup
                </label>
                <div className="relative">
                  <input
                    id="target-cup"
                    type="text"
                    inputMode="numeric"
                    placeholder="contoh: 50"
                    value={target}
                    onChange={(e) => {
                      setTarget(e.target.value.replace(/\D/g, ''))
                      setErrorField((x) => ({ ...x, target: '' }))
                    }}
                    aria-invalid={!!errorField.target}
                    className={`input pr-16 text-lg font-semibold ${errorField.target ? '!border-merah-600' : ''}`}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-tinta-700/70">
                    cup
                  </span>
                </div>
                {errorField.target && <p className="mt-1.5 text-sm font-medium text-merah-600">{errorField.target}</p>}
              </div>
            </div>
          )}
          {errorField.buah && <p className="-mt-3 text-sm font-medium text-merah-600">{errorField.buah}</p>}

          <PilihCup value={cup} onChange={setCup} />

          {errorHitung && <Alert type="error">{errorHitung}</Alert>}

          <button type="submit" disabled={menghitung} className="btn btn-primary w-full px-5 py-3.5">
            {menghitung ? (
              <>
                <Spinner /> Menghitung…
              </>
            ) : mode === 'estimasi' ? (
              'Hitung estimasi'
            ) : (
              'Hitung kebutuhan buah'
            )}
          </button>
        </form>
      </Kartu>

      <div ref={hasilRef} className="scroll-mt-24">
        <Kartu className="h-full">
          {/* hasil hanya tampil kalau sesuai mode yang sedang dibuka */}
          {hasil?.mode === mode && mode === 'estimasi' && <HasilSatu hasil={hasil.data} />}
          {hasil?.mode === mode && mode === 'target' && <HasilKebutuhan hasil={hasil.data} />}
          {hasil?.mode !== mode && (
            <HasilKosong
              teks={
                mode === 'estimasi'
                  ? 'Pilih buah, isi berat atau jumlahnya, lalu tekan Hitung estimasi.'
                  : 'Pilih buah dan isi target cup — nanti terlihat berapa kg buah yang perlu disiapkan.'
              }
            />
          )}
        </Kartu>
      </div>
    </div>
  )
}
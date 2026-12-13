import { useRef, useState } from 'react'
import { api, pesanError } from '../utils/api'
import { useMuatData } from '../utils/useMuatData'
import { keAngka, validasiNilai } from '../utils/validasi'
import Kartu from '../components/Kartu'
import InputBuah from '../components/InputBuah'
import PilihCup from '../components/PilihCup'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import { HasilKombinasi, HasilKosong } from '../components/Hasil'

const inputKosong = { tipe: 'berat', nilai: '' }

/**
 * Buah Kombinasi: pilih 2 buah apa saja + berat/jumlah masing-masing.
 * Total cup = cup dari Buah A + cup dari Buah B (sama dengan backend /calculate-combination).
 * Porsi (%) dihitung dari berat yang diisi, hanya untuk ditampilkan.
 */
export default function Kombinasi() {
  const { data: daftarBuah, loading, error, muatUlang } = useMuatData(api.getBuah)

  const [buahA, setBuahA] = useState('')
  const [buahB, setBuahB] = useState('')
  const [inputA, setInputA] = useState(inputKosong)
  const [inputB, setInputB] = useState(inputKosong)
  const [cup, setCup] = useState('large')
  const [errorField, setErrorField] = useState({})

  const [menghitung, setMenghitung] = useState(false)
  const [hasil, setHasil] = useState(null)
  const [errorHitung, setErrorHitung] = useState('')
  const hasilRef = useRef(null)

  const cariBuah = (id) => daftarBuah?.find((b) => b.id === Number(id))
  const objA = cariBuah(buahA)
  const objB = cariBuah(buahB)

  function gantiBuah(sisi, id) {
    const set = sisi === 'A' ? setBuahA : setBuahB
    const setInput = sisi === 'A' ? setInputA : setInputB
    set(id)
    setHasil(null)
    setErrorField((e) => ({ ...e, [`buah${sisi}`]: '' }))
    // buah tanpa berat rata-rata (mis. Mix Berry) hanya bisa diisi kg
    if (cariBuah(id) && !cariBuah(id).berat_rata_g) setInput((s) => ({ ...s, tipe: 'berat' }))
  }

  async function hitung(e) {
    e.preventDefault()
    const err = {
      buahA: buahA ? '' : 'Pilih buah A',
      buahB: !buahB ? 'Pilih buah B' : buahB === buahA ? 'Pilih buah yang berbeda dari buah A' : '',
      nilaiA: validasiNilai(inputA.nilai, inputA.tipe),
      nilaiB: validasiNilai(inputB.nilai, inputB.tipe),
    }
    setErrorField(err)
    if (Object.values(err).some(Boolean)) return

    setMenghitung(true)
    setErrorHitung('')
    try {
      const res = await api.hitungKombinasi({
        ukuran_cup: cup,
        buah: [
          { buah_id: Number(buahA), tipe_input: inputA.tipe, nilai: keAngka(inputA.nilai) },
          { buah_id: Number(buahB), tipe_input: inputB.tipe, nilai: keAngka(inputB.nilai) },
        ],
      })
      setHasil(res)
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
        <Spinner /> Memuat data buah…
      </div>
    )
  if (error) return <Alert type="error" onRetry={muatUlang}>{error}</Alert>

  // Porsi dari berat yang diisi (kg langsung, jumlah buah × berat rata-rata)
  const keGramInput = (buah, input) => {
    const n = keAngka(input.nilai)
    if (!buah || !(n > 0)) return 0
    return input.tipe === 'jumlah' ? n * (buah.berat_rata_g || 0) : n * 1000
  }
  const gA = keGramInput(objA, inputA)
  const gB = keGramInput(objB, inputB)
  const porsiA = gA + gB > 0 ? Math.round((gA / (gA + gB)) * 100) : null

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      <Kartu>
        <form onSubmit={hitung} className="space-y-6" noValidate>
          <div>
            <InputBuah
              label="Buah A"
              idPrefix="a"
              daftarBuah={daftarBuah}
              buahId={buahA}
              onBuahChange={(id) => gantiBuah('A', id)}
              tipe={inputA.tipe}
              onTipeChange={(t) => setInputA((s) => ({ ...s, tipe: t }))}
              nilai={inputA.nilai}
              onNilaiChange={(v) => {
                setInputA((s) => ({ ...s, nilai: v }))
                setErrorField((e) => ({ ...e, nilaiA: '' }))
              }}
              error={errorField.nilaiA}
            />
            {errorField.buahA && <p className="mt-1.5 text-sm font-medium text-merah-600">{errorField.buahA}</p>}
          </div>

          <div className="flex items-center gap-3 text-tinta-700/50" aria-hidden>
            <span className="h-px flex-1 bg-garis" />
            <span className="grid size-7 place-items-center rounded-full border border-garis bg-krem text-sm font-bold">
              +
            </span>
            <span className="h-px flex-1 bg-garis" />
          </div>

          <div>
            <InputBuah
              label="Buah B"
              idPrefix="b"
              daftarBuah={daftarBuah.filter((b) => String(b.id) !== buahA)}
              buahId={buahB}
              onBuahChange={(id) => gantiBuah('B', id)}
              tipe={inputB.tipe}
              onTipeChange={(t) => setInputB((s) => ({ ...s, tipe: t }))}
              nilai={inputB.nilai}
              onNilaiChange={(v) => {
                setInputB((s) => ({ ...s, nilai: v }))
                setErrorField((e) => ({ ...e, nilaiB: '' }))
              }}
              error={errorField.nilaiB}
            />
            {errorField.buahB && <p className="mt-1.5 text-sm font-medium text-merah-600">{errorField.buahB}</p>}
          </div>

          {/* Porsi dihitung otomatis dari berat */}
          {porsiA !== null && objA && objB && (
            <div className="rounded-xl bg-krem p-3">
              <p className="mb-2 text-xs font-bold text-tinta-700">Porsi dari berat yang diisi</p>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-white">
                <span className="bg-oranye-500" style={{ width: `${porsiA}%` }} />
                <span className="bg-brand-500/60" style={{ width: `${100 - porsiA}%` }} />
              </div>
              <p className="mt-1.5 flex justify-between text-xs font-semibold text-tinta-700">
                <span>{objA.nama} {porsiA}%</span>
                <span>{objB.nama} {100 - porsiA}%</span>
              </p>
            </div>
          )}

          <PilihCup value={cup} onChange={setCup} />

          {errorHitung && <Alert type="error">{errorHitung}</Alert>}

          <button type="submit" disabled={menghitung} className="btn btn-primary w-full px-5 py-3.5">
            {menghitung ? (
              <>
                <Spinner /> Menghitung…
              </>
            ) : (
              'Hitung estimasi'
            )}
          </button>
        </form>
      </Kartu>

      <div ref={hasilRef} className="scroll-mt-4">
        <Kartu className="h-full">
          {hasil ? (
            <HasilKombinasi hasil={hasil} />
          ) : (
            <HasilKosong teks="Pilih dua buah, isi berat atau jumlah masing-masing, lalu tekan Hitung estimasi." />
          )}
        </Kartu>
      </div>
    </div>
  )
}

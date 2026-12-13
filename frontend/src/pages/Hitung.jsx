import { useSearchParams } from 'react-router-dom'
import GambarBuah from '../components/GambarBuah'
import SatuBuah from './SatuBuah'
import Kombinasi from './Kombinasi'

const JENIS = [
  { id: 'satuan', label: 'Buah Satuan', ket: 'Satu jenis buah · bisa Target Cup', gambar: ['Jeruk'] },
  { id: 'kombinasi', label: 'Buah Kombinasi', ket: 'Dua buah dalam satu cup', gambar: ['Semangka', 'Melon'] },
]

/**
 * Halaman Hitung — gabungan "Satu Buah" dan "Kombinasi".
 * Pilihan disimpan di alamat: /hitung (satuan), /hitung?mode=target (Target Cup → Buah), /hitung?jenis=kombinasi
 */
export default function Hitung() {
  const [params, setParams] = useSearchParams()
  const jenis = params.get('jenis') === 'kombinasi' ? 'kombinasi' : 'satuan'

  const pilih = (id) => setParams(id === 'kombinasi' ? { jenis: 'kombinasi' } : {}, { replace: true })

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3" role="tablist" aria-label="Jenis perhitungan">
        {JENIS.map((j) => {
          const aktif = jenis === j.id
          return (
            <button
              key={j.id}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => pilih(j.id)}
              className={`flex min-w-0 items-center gap-2 rounded-3xl border-2 p-3 text-left transition sm:gap-4 sm:p-4 ${
                aktif
                  ? 'border-oranye-500 bg-[#fffaf2] shadow-lembut'
                  : 'border-transparent bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <span className="flex shrink-0 -space-x-5 sm:-space-x-4">
                {j.gambar.map((g) => (
                  <GambarBuah key={g} nama={g} className="h-9 w-9 ring-2 ring-white sm:h-14 sm:w-14" />
                ))}
              </span>
              <span className="min-w-0">
                <span className={`block font-display text-base font-semibold leading-tight sm:text-xl ${aktif ? 'text-tinta-900' : ''}`}>
                  {j.label}
                </span>
                <span className={`hidden text-sm sm:block ${aktif ? 'text-tinta-700' : 'text-mint-300/90'}`}>{j.ket}</span>
              </span>
            </button>
          )
        })}
      </div>

      {/* key: form direset saat ganti jenis */}
      {jenis === 'kombinasi' ? <Kombinasi key="kombinasi" /> : <SatuBuah key="satuan" />}
    </div>
  )
}

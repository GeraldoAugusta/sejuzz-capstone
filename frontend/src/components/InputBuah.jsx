import { gram } from '../utils/format'
import GambarBuah from './GambarBuah'

/**
 * Satu blok input: pilih buah + berat (kg) / jumlah (buah).
 * Dipakai 1× di halaman Satu Buah dan 2× di halaman Kombinasi.
 */
export default function InputBuah({
  label,
  idPrefix,
  daftarBuah,
  buahId,
  onBuahChange,
  tipe,
  onTipeChange,
  nilai,
  onNilaiChange,
  placeholderBuah = 'Pilih buah',
  disabled = false,
  error,
}) {
  const buah = daftarBuah.find((b) => b.id === Number(buahId))
  const bisaJumlah = !buah || buah.berat_rata_g

  return (
    <div className="space-y-3">
      {label && <p className="text-xs font-bold uppercase tracking-wider text-brand-600">{label}</p>}

      <div>
        <label htmlFor={`${idPrefix}-buah`} className="label">
          Jenis buah
        </label>
        <div className="flex items-center gap-3">
          {buah ? (
            <GambarBuah nama={buah.nama} className="h-12 w-12 shadow-lembut" />
          ) : (
            <span className="h-12 w-12 shrink-0 rounded-full border-2 border-dashed border-garis" aria-hidden />
          )}
          <select
            id={`${idPrefix}-buah`}
            value={buahId}
            disabled={disabled}
            onChange={(e) => onBuahChange(e.target.value)}
            className="input"
          >
            <option value="">{placeholderBuah}</option>
            {daftarBuah.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor={`${idPrefix}-nilai`} className="text-sm font-semibold">
            {tipe === 'berat' ? 'Berat buah' : 'Jumlah buah'}
          </label>
          <div className="flex rounded-lg bg-krem p-0.5 text-xs font-semibold" role="group" aria-label="Satuan input">
            <button
              type="button"
              onClick={() => onTipeChange('berat')}
              className={`rounded-md px-2.5 py-1 ${tipe === 'berat' ? 'bg-white shadow-sm' : 'text-tinta-700/60'}`}
            >
              kg
            </button>
            <button
              type="button"
              disabled={!bisaJumlah}
              title={!bisaJumlah ? `${buah?.nama} hanya bisa dihitung per kg` : undefined}
              onClick={() => onTipeChange('jumlah')}
              className={`rounded-md px-2.5 py-1 disabled:cursor-not-allowed disabled:opacity-40 ${
                tipe === 'jumlah' ? 'bg-white shadow-sm' : 'text-tinta-700/60'
              }`}
            >
              buah
            </button>
          </div>
        </div>
        <div className="relative">
          <input
            id={`${idPrefix}-nilai`}
            type="text"
            inputMode={tipe === 'berat' ? 'decimal' : 'numeric'}
            placeholder={tipe === 'berat' ? 'contoh: 2,5' : 'contoh: 4'}
            value={nilai}
            disabled={disabled}
            onChange={(e) => onNilaiChange(e.target.value.replace(/[^\d.,]/g, ''))}
            aria-invalid={!!error}
            aria-describedby={error ? `${idPrefix}-error` : undefined}
            className={`w-full rounded-xl border bg-white py-3 pr-16 pl-4 text-lg font-semibold outline-none focus:ring-2 disabled:bg-krem ${
              error
                ? 'border-merah-600 focus:ring-merah-600/20'
                : 'border-garis focus:border-tinta-700 focus:ring-brand-500/20'
            }`}
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-tinta-700/60">
            {tipe === 'berat' ? 'kg' : 'buah'}
          </span>
        </div>
        {error ? (
          <p id={`${idPrefix}-error`} className="mt-1.5 text-sm font-medium text-merah-600">
            {error}
          </p>
        ) : (
          tipe === 'jumlah' &&
          buah?.berat_rata_g && (
            <p className="mt-1.5 text-xs text-tinta-700/70">1 {buah.nama.toLowerCase()} ≈ {gram(buah.berat_rata_g)}</p>
          )
        )}
      </div>
    </div>
  )
}

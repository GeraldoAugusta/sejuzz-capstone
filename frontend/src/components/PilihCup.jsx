import { UKURAN_CUP } from '../utils/mockData'

export default function PilihCup({ value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">Ukuran cup</legend>
      <div className="grid grid-cols-2 gap-2">
        {UKURAN_CUP.map((u) => {
          const aktif = value === u.id
          return (
            <label
              key={u.id}
              className={`flex cursor-pointer items-center justify-between rounded-xl border-2 px-4 py-3 transition ${
                aktif ? 'border-tinta-700 bg-mint-100' : 'border-garis bg-white hover:border-brand-500/50'
              }`}
            >
              <input
                type="radio"
                name="ukuran_cup"
                value={u.id}
                checked={aktif}
                onChange={() => onChange(u.id)}
                className="sr-only"
              />
              <span className="font-semibold">{u.label}</span>
              <span className="text-xs text-tinta-700/70">{u.volume}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

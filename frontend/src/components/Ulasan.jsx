import { useState } from 'react'
import { api, pesanError } from '../utils/api'
import Spinner from './Spinner'

const GAYA = {
  positif: { label: 'Positif', emoji: '😊', kelas: 'bg-emerald-100 text-emerald-800' },
  negatif: { label: 'Negatif', emoji: '😞', kelas: 'bg-merah-100 text-merah-600' },
  netral: { label: 'Netral', emoji: '😐', kelas: 'bg-krem text-tinta-700' },
}

const formatTanggal = (iso) =>
  iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

/**
 * Label hasil analisis sentimen (😊 Positif / 😞 Negatif).
 * yakin = false → tambah label "Perlu Dicek" (AI kurang yakin, arahan tim AI).
 */
// Skor dari backend tidak ditampilkan: nilainya skor polaritas (bisa negatif), bukan persen keyakinan.
export function LabelSentimen({ sentimen, yakin = true }) {
  const g = GAYA[sentimen] ?? GAYA.netral
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${g.kelas}`}>
        <span aria-hidden>{g.emoji}</span> {g.label}
      </span>
      {!yakin && (
        <span className="rounded-full bg-oranye-500/20 px-2.5 py-1 text-xs font-bold text-kayu-tua" title="AI kurang yakin dengan hasil ini">
          ⚠ Perlu Dicek
        </span>
      )}
    </span>
  )
}

/** Satu kartu ulasan pelanggan */
export function KartuUlasan({ ulasan }) {
  return (
    <li className="kartu flex flex-col !p-5">
      <span className="font-display text-4xl leading-none text-oranye-500" aria-hidden>
        “
      </span>
      <p className="mt-1 line-clamp-4 flex-1 text-sm leading-relaxed text-tinta-900">{ulasan.teks}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-garis pt-3">
        <span className="text-xs text-tinta-700">
          <b className="text-tinta-900">{ulasan.nama || 'Pelanggan Sejuzz'}</b>
          {ulasan.waktu && ` · ${formatTanggal(ulasan.waktu)}`}
        </span>
        <LabelSentimen sentimen={ulasan.sentimen} keyakinan={ulasan.keyakinan} yakin={ulasan.yakin} />
      </div>
    </li>
  )
}

/**
 * Formulir tulis ulasan → dianalisis AI (POST /api/v1/sentimen lewat backend).
 * onTerkirim(ulasan) dipanggil setelah berhasil, untuk menambahkan ke daftar.
 */
export function FormUlasan({ onTerkirim }) {
  const [teks, setTeks] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [error, setError] = useState('')
  const [hasil, setHasil] = useState(null)

  async function kirim(e) {
    e.preventDefault()
    const isi = teks.trim()
    if (isi.length < 5) return setError('Tulis ulasan minimal 5 huruf.')
    setMengirim(true)
    setError('')
    setHasil(null)
    try {
      const u = await api.kirimUlasan(isi)
      setHasil(u)
      setTeks('')
      onTerkirim?.(u)
    } catch (err) {
      // 422 = teks tidak bisa dianalisis (mis. hanya emoji)
      setError(
        err?.response?.status === 422
          ? err.response.data?.message ||
              err.response.data?.error ||
              'Teks tidak bisa dianalisis. Tulis ulasan dengan kata-kata, bukan hanya emoji.'
          : pesanError(err),
      )
    } finally {
      setMengirim(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="kartu space-y-3">
      <div>
        <label htmlFor="ulasan-baru" className="label">
          Bagaimana jus Sejuzz menurutmu?
        </label>
        <textarea
          id="ulasan-baru"
          rows={3}
          maxLength={500}
          value={teks}
          onChange={(e) => {
            setTeks(e.target.value)
            setError('')
          }}
          placeholder="Contoh: Jus mangganya segar dan kental, pelayanannya cepat."
          className="input resize-none"
        />
        <p className="mt-1 text-right text-xs text-tinta-700/70">{teks.length}/500</p>
      </div>

      {error && <p className="rounded-xl bg-merah-100 px-3 py-2 text-sm font-medium text-merah-600">{error}</p>}

      {hasil && (
        <div className="rounded-xl bg-krem px-3 py-2 text-sm text-tinta-900">
          <p className="flex flex-wrap items-center gap-2">
            Terima kasih! Hasil analisis AI:{' '}
            <LabelSentimen sentimen={hasil.sentimen} keyakinan={hasil.keyakinan} yakin={hasil.yakin} />
          </p>
          {hasil.peringatan && <p className="mt-1 text-xs text-tinta-700">Catatan AI: {hasil.peringatan}</p>}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-tinta-700">Ulasan dianalisis AI untuk mengetahui sentimennya (positif/negatif).</p>
        <button type="submit" disabled={mengirim} className="btn btn-primary px-6 py-3 text-sm">
          {mengirim ? (
            <>
              <Spinner /> Menganalisis…
            </>
          ) : (
            'Kirim ulasan'
          )}
        </button>
      </div>
    </form>
  )
}

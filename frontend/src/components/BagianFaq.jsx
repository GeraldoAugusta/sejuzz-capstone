import { useState } from 'react'
import { api, pesanError } from '../utils/api'
import Spinner from './Spinner'

const CONTOH = [
  'Kenapa hasilnya ada kisaran cup?',
  'Bagaimana cara mengubah takaran?',
  'Apa bedanya buah satuan dan kombinasi?',
  'Bagaimana cara menghitung target cup?',
  'Apa itu kehilangan produksi?',
  'Kenapa harus login untuk melihat riwayat?',
]

/**
 * Pertanyaan Umum (FAQ) di Beranda — dijawab AI dari panduan aplikasi (RAG tim AI),
 * lewat backend: POST /api/v1/ai/faq { message } → { answer }. Bebas tanpa login.
 */
export default function BagianFaq() {
  const [teks, setTeks] = useState('')
  const [tanyaJawab, setTanyaJawab] = useState([]) // [{ tanya, jawab, sumber, gagal }]
  const [memuat, setMemuat] = useState(false)

  async function tanya(pertanyaan) {
    const isi = pertanyaan.trim()
    if (!isi || memuat) return
    setTeks('')
    setMemuat(true)
    try {
      const res = await api.tanyaFaq(isi)
      setTanyaJawab((d) => [
        {
          tanya: isi,
          jawab: res.terjawab ? res.jawaban : 'Belum ada jawaban di panduan untuk pertanyaan ini. Coba kalimat lain, atau tanyakan lewat tombol Tanya AI.',
          sumber: res.sumber,
          gagal: !res.terjawab,
        },
        ...d,
      ])
    } catch (err) {
      setTanyaJawab((d) => [{ tanya: isi, jawab: pesanError(err), gagal: true }, ...d])
    } finally {
      setMemuat(false)
    }
  }

  return (
    <section id="faq" className="scroll-mt-28 pt-10">
      <div className="mb-6">
        <span className="inline-block rounded-full border border-mint-300/40 bg-white/10 px-4 py-1.5 text-sm font-bold text-mint-300 backdrop-blur">
          Bantuan
        </span>
        <h2 className="mt-3 text-4xl text-white sm:text-5xl">Pertanyaan Umum (FAQ)</h2>
        <p className="mt-1 text-mint-300/90">Bingung cara pakai web Sejuzz? Pilih pertanyaan atau tulis sendiri, AI menjawab dari panduan aplikasi.</p>
      </div>

      <div className="kartu space-y-5">
        <div className="flex flex-wrap gap-2">
          {CONTOH.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => tanya(c)}
              disabled={memuat}
              className="rounded-full border border-garis bg-white px-3.5 py-2 text-left text-sm font-semibold text-tinta-700 transition hover:border-brand-500 hover:text-brand-600 disabled:opacity-60"
            >
              {c}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            tanya(teks)
          }}
          className="flex gap-2"
        >
          <input
            value={teks}
            onChange={(e) => setTeks(e.target.value)}
            maxLength={300}
            placeholder="Contoh: Kenapa hasilnya ada kisaran cup?"
            aria-label="Pertanyaan tentang cara pakai aplikasi"
            className="input flex-1"
          />
          <button type="submit" disabled={memuat || !teks.trim()} className="btn btn-primary px-5 py-3 text-sm">
            {memuat ? <Spinner /> : 'Tanya'}
          </button>
        </form>

        {memuat && (
          <p className="flex items-center gap-2 text-sm text-tinta-700">
            <Spinner /> Mencari jawaban di panduan…
          </p>
        )}

        {tanyaJawab.length > 0 && (
          <ul className="space-y-3" aria-live="polite">
            {tanyaJawab.map((q, i) => (
              <li key={`${i}-${q.tanya}`} className="rounded-2xl border border-garis bg-white p-4">
                <p className="font-extrabold text-tinta-900">{q.tanya}</p>
                <p className={`mt-1.5 whitespace-pre-line text-sm leading-relaxed ${q.gagal ? 'text-tinta-700' : 'text-tinta-900'}`}>
                  {q.jawab}
                </p>
                {q.sumber?.length > 0 && <p className="mt-2 text-xs text-tinta-700/70">Sumber: {q.sumber.join(', ')}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

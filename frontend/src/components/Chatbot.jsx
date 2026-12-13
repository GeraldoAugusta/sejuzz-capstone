import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, pesanError } from '../utils/api'
import Spinner from './Spinner'

const SAPAAN = 'Halo! Aku asisten Sejuzz. Tanya soal estimasi cup jus, kebutuhan buah, atau takaran, ya.'
const SARAN = ['5 kg semangka jadi berapa cup?', 'Butuh berapa mangga untuk 20 cup large?', 'Buah apa yang paling hemat?']

/**
 * Chatbot AI — tombol di kanan bawah, bisa dipakai siapa saja.
 * Pesan dikirim ke backend (POST /api/v1/chat); frontend TIDAK memanggil layanan AI langsung.
 * (Pertanyaan cara pakai / FAQ ada di Beranda: components/BagianFaq.jsx)
 */
export default function Chatbot() {
  const [buka, setBuka] = useState(false)
  const [pesan, setPesan] = useState([{ dari: 'ai', teks: SAPAAN }])
  const [teks, setTeks] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const bawahRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (buka) {
      bawahRef.current?.scrollIntoView({ block: 'end' })
      inputRef.current?.focus()
    }
  }, [buka, pesan])

  useEffect(() => {
    if (!buka) return
    const esc = (e) => e.key === 'Escape' && setBuka(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [buka])

  async function kirim(isi) {
    const tanya = isi.trim()
    if (!tanya || mengirim) return
    if (tanya.length > 500) {
      setPesan((p) => [...p, { dari: 'error', teks: 'Pertanyaan terlalu panjang (maksimal 500 karakter).' }])
      return
    }
    setTeks('')
    setPesan((p) => [...p, { dari: 'saya', teks: tanya }])
    setMengirim(true)
    try {
      const res = await api.chat(tanya)
      setPesan((p) => [...p, { dari: 'ai', teks: res.balasan || 'Maaf, belum ada jawaban. Coba tanyakan dengan kalimat lain.' }])
    } catch (err) {
      setPesan((p) => [...p, { dari: 'error', teks: pesanError(err), ulang: tanya }])
    } finally {
      setMengirim(false)
    }
  }

  return (
    <>
      {/* tombol buka/tutup */}
      <button
        type="button"
        onClick={() => setBuka((b) => !b)}
        aria-expanded={buka}
        aria-label={buka ? 'Tutup chat' : 'Tanya asisten Sejuzz'}
        className="fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full bg-oranye-500 py-3 pl-3 pr-4 font-bold text-kayu-tua shadow-xl ring-4 ring-kayu-tua/20 transition hover:bg-kayu-terang lg:bottom-6 lg:right-6"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden>
          {buka ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
            />
          )}
        </svg>
        <span className="hidden sm:inline">{buka ? 'Tutup' : 'Tanya AI'}</span>
      </button>

      {buka && (
        <section
          role="dialog"
          aria-label="Chat asisten Sejuzz"
          className="fixed inset-x-3 bottom-40 z-40 flex max-h-[65dvh] animate-muncul flex-col overflow-hidden rounded-3xl bg-[#fffaf2] shadow-2xl ring-1 ring-black/10 sm:inset-x-auto sm:right-4 sm:w-96 lg:bottom-24 lg:right-6"
        >
          <header className="flex items-center gap-3 bg-kayu-tua px-4 py-3 text-white">
            <img src="/logo-sejuzz.png" alt="" className="h-9 w-9 rounded-full" />
            <div>
              <p className="font-display text-lg font-semibold leading-tight">Asisten Sejuzz</p>
              <p className="text-xs text-mint-300/80">Dijawab oleh AI · bisa keliru, cek lagi di kalkulator</p>
            </div>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {pesan.map((p, i) => (
              <div key={i} className={`flex ${p.dari === 'saya' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    p.dari === 'saya'
                      ? 'rounded-br-md bg-brand-500 text-white'
                      : p.dari === 'error'
                        ? 'rounded-bl-md bg-merah-100 text-merah-600'
                        : 'rounded-bl-md bg-white text-tinta-900 shadow-sm'
                  }`}
                >
                  {p.teks}
                  {p.ulang && (
                    <button
                      type="button"
                      onClick={() => kirim(p.ulang)}
                      className="mt-1.5 block text-xs font-extrabold underline"
                    >
                      Coba lagi
                    </button>
                  )}
                </div>
              </div>
            ))}
            {mengirim && (
              <div className="flex items-center gap-2 text-sm text-tinta-700">
                <Spinner /> Asisten sedang mengetik…
              </div>
            )}
            {pesan.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SARAN.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => kirim(s)}
                    className="rounded-full border border-garis bg-white px-3 py-1.5 text-left text-xs font-semibold text-tinta-700 hover:border-brand-500"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bawahRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              kirim(teks)
            }}
            className="flex gap-2 border-t border-garis p-3"
          >
            <input
              ref={inputRef}
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
              maxLength={500}
              placeholder="Tulis pertanyaan…"
              aria-label="Pertanyaan untuk asisten"
              className="input flex-1 !py-2.5"
            />
            <button type="submit" disabled={mengirim || !teks.trim()} className="btn btn-primary px-4 py-2.5 text-sm">
              Kirim
            </button>
          </form>

          {/* Panduan statis (bukan pesan): hitungan target cup lebih tepat lewat kalkulator */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-garis bg-krem px-3 py-2.5">
            <p className="text-xs text-tinta-700">
              💡 Ingin menghitung target cup? Gunakan fitur <b>Target Cup</b>.
            </p>
            <Link
              to="/hitung?mode=target"
              onClick={() => setBuka(false)}
              className="shrink-0 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600"
            >
              Buka Target Cup →
            </Link>
          </div>
        </section>
      )}
    </>
  )
}

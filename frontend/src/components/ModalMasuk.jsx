import { useEffect, useRef, useState } from 'react'
import { api, pesanError, USE_MOCK } from '../utils/api'
import { useAuth } from './AuthProvider'
import { useToast } from './Toast'
import Alert from './Alert'
import Spinner from './Spinner'
import Ikon from './Ikon'

const emailValid = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

/**
 * Popup Masuk (gaya "Get the full experience").
 * Langkah 1: isi email → Lanjutkan. Langkah 2: isi password → Masuk.
 * Props: onTutup() dipanggil saat tombol X / latar / Esc ditekan, onBerhasil() setelah login.
 */
export default function ModalMasuk({ onTutup, onBerhasil }) {
  const { masuk } = useAuth()
  const { addToast } = useToast()

  const [langkah, setLangkah] = useState('email') // 'email' | 'password'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [lihatPassword, setLihatPassword] = useState(false)
  const [ingat, setIngat] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  // kunci scroll halaman di belakang + tutup dengan tombol Esc
  useEffect(() => {
    const awal = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const esc = (e) => e.key === 'Escape' && onTutup()
    window.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = awal
      window.removeEventListener('keydown', esc)
    }
  }, [onTutup])

  // fokus ke input setiap ganti langkah
  useEffect(() => {
    inputRef.current?.focus()
  }, [langkah])

  function lanjut(e) {
    e.preventDefault()
    if (!emailValid(email.trim())) return setError('Masukkan email yang valid.')
    setError('')
    setLangkah('password')
  }

  async function kirim(e) {
    e.preventDefault()
    if (!password) return setError('Isi password kamu.')
    setLoading(true)
    setError('')
    try {
      const sesi = await api.login({ email: email.trim(), password })
      masuk(sesi, ingat)
      addToast(`Selamat datang, ${sesi.user.nama}!`, 'success')
      onBerhasil()
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-0 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onTutup()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-masuk"
    >
      <div className="relative flex h-full w-full max-w-5xl animate-muncul overflow-y-auto bg-white sm:h-auto sm:max-h-[92dvh] sm:rounded-3xl sm:shadow-2xl">
        {/* tombol tutup */}
        <button
          onClick={onTutup}
          aria-label="Tutup"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full text-tinta-900 transition hover:bg-krem sm:right-6 sm:top-6"
        >
          <Ikon nama="tutup" className="h-6 w-6" />
        </button>

        {/* kiri: formulir */}
        <div className="flex w-full flex-col justify-center px-6 py-14 sm:px-12 sm:py-16 md:w-1/2 lg:px-16">
          <div className="flex items-center gap-2.5">
            <img src="/logo-sejuzz.png" alt="" className="h-11 w-11 rounded-full" />
            <span className="font-display text-3xl font-semibold text-brand-500">Sejuzz</span>
          </div>

          <h1 id="judul-masuk" className="mt-6 text-4xl leading-tight text-tinta-900 sm:text-[2.6rem]">
            {langkah === 'email' ? 'Masuk ke Sejuzz' : 'Masukkan password'}
          </h1>
          <p className="mt-3 text-lg text-tinta-700">
            {langkah === 'email'
              ? 'Khusus owner Sejuzz: atur takaran, lihat riwayat, dan insight buah. Kalkulator jus bisa dipakai tanpa login.'
              : 'Satu langkah lagi untuk mulai menghitung.'}
          </p>

          {USE_MOCK && langkah === 'email' && (
            <p className="mt-5 rounded-xl bg-mint-100 px-4 py-2.5 text-sm text-tinta-900">
              <b>Mode lokal</b> (belum tersambung backend), akun uji: <code>owner@sejuzz.com</code> / <code>sejuzz123</code>
            </p>
          )}

          {langkah === 'email' ? (
            <form onSubmit={lanjut} noValidate className="mt-7">
              <label htmlFor="email" className="mb-1.5 block text-sm font-bold text-tinta-900">
                Email
              </label>
              <input
                ref={inputRef}
                id="email"
                type="email"
                autoComplete="email"
                placeholder="Masukkan email kamu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                className="w-full rounded-xl border border-tinta-700/30 bg-white px-4 py-3.5 text-lg outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
              />
              {error && (
                <div className="mt-3">
                  <Alert type="error">{error}</Alert>
                </div>
              )}
              <button type="submit" className="btn btn-primary mt-3 w-full rounded-xl py-4 text-lg">
                Lanjutkan
              </button>
            </form>
          ) : (
            <form onSubmit={kirim} noValidate className="mt-7">
              {/* email yang dipakai + tombol ganti */}
              <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-krem px-4 py-3">
                <span className="truncate font-semibold text-tinta-900">{email.trim()}</span>
                <button
                  type="button"
                  onClick={() => {
                    setLangkah('email')
                    setPassword('')
                    setError('')
                  }}
                  className="shrink-0 text-sm font-extrabold text-brand-500 hover:underline"
                >
                  Ganti
                </button>
              </div>

              <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-tinta-900">
                Password
              </label>
              <div className="relative">
                <input
                  ref={inputRef}
                  id="password"
                  type={lihatPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setError('')
                  }}
                  className="w-full rounded-xl border border-tinta-700/30 bg-white py-3.5 pl-4 pr-28 text-lg outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                />
                <button
                  type="button"
                  onClick={() => setLihatPassword((v) => !v)}
                  className="absolute inset-y-0 right-4 text-sm font-extrabold text-brand-500"
                >
                  {lihatPassword ? 'Sembunyikan' : 'Lihat'}
                </button>
              </div>
              {error && (
                <div className="mt-3">
                  <Alert type="error">{error}</Alert>
                </div>
              )}
              <button type="submit" disabled={loading} className="btn btn-primary mt-3 w-full rounded-xl py-4 text-lg">
                {loading ? (
                  <>
                    <Spinner /> Memproses…
                  </>
                ) : (
                  'Masuk'
                )}
              </button>
            </form>
          )}

          <label className="mt-6 flex w-fit cursor-pointer items-center gap-3 text-lg text-tinta-900">
            <input
              type="checkbox"
              checked={ingat}
              onChange={(e) => setIngat(e.target.checked)}
              className="h-5 w-5 rounded accent-brand-500"
            />
            Ingat saya
          </label>

          <p className="mt-4 text-sm text-tinta-700">
            Lupa password? Hubungi tim pengembang Sejuzz. Login hanya untuk owner, tidak ada pendaftaran akun baru.
          </p>
        </div>

        {/* kanan: foto + lencana bulat (disembunyikan di HP) */}
        <div className="relative hidden items-center justify-center py-16 pl-4 pr-16 md:flex md:w-1/2">
          <div className="relative h-full max-h-[34rem] w-full max-w-sm">
            <img
              src="/banner-sejuzz.webp"
              alt="Sejuzz Café — Fresh Fruit Everyday"
              className="h-full min-h-[28rem] w-full rounded-2xl object-cover shadow-lembut"
            />
            <div className="absolute -right-12 top-1/2 grid h-32 w-32 -translate-y-1/2 place-items-center rounded-full bg-oranye-500 shadow-xl ring-8 ring-white">
              <img src="/logo-sejuzz.png" alt="" className="h-20 w-20 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

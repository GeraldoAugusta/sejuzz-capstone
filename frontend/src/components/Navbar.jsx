import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import Ikon from './Ikon'
import { useAuth } from './AuthProvider'
import { useToast } from './Toast'

/** Menu atas: logo, menu (desktop), dan tombol Masuk / akun. */
export default function Navbar({ menu }) {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-30 bg-kayu-tua/80 backdrop-blur transition-shadow ${
        scrolled ? 'shadow-[0_1px_0_rgba(222,189,137,0.25),0_8px_24px_-12px_rgba(0,0,0,0.5)]' : ''
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:h-20 sm:px-8">
        <Link to="/" aria-label="Beranda Sejuzz">
          <Logo size="h-11 w-11 sm:h-12 sm:w-12" />
        </Link>

        {/* menu desktop */}
        <nav className="mx-auto hidden items-center gap-0.5 rounded-full bg-white p-1.5 shadow-sm lg:flex" aria-label="Menu utama">
          {menu.map((m) => (
            <NavLink
              key={m.path}
              to={m.path}
              end
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-extrabold transition xl:px-4 ${
                  isActive ? 'bg-brand-500 text-white shadow' : 'text-tinta-700 hover:bg-brand-100 hover:text-brand-600'
                }`
              }
            >
              <Ikon nama={m.ikon} className="hidden h-[18px] w-[18px] xl:block" />
              {m.label}
              {!user && !m.publik && <Ikon nama="kunci" className="h-3.5 w-3.5 opacity-50" />}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <Akun />
        </div>
      </div>
    </header>
  )
}

function Akun() {
  const { user, keluar } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [buka, setBuka] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const tutup = (e) => ref.current && !ref.current.contains(e.target) && setBuka(false)
    document.addEventListener('mousedown', tutup)
    return () => document.removeEventListener('mousedown', tutup)
  }, [])

  if (!user)
    return (
      <Link to="/" state={{ masuk: true }} className="btn bg-oranye-500 px-5 py-2.5 text-sm text-kayu-tua shadow-md hover:bg-kayu-terang">
        <Ikon nama="user" className="h-4 w-4" /> Masuk
      </Link>
    )

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setBuka((b) => !b)}
        aria-expanded={buka}
        className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 shadow-sm hover:ring-2 hover:ring-brand-500/30"
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 font-display font-semibold text-lg text-white">
          {user.nama.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-extrabold sm:block">{user.nama}</span>
      </button>

      {buka && (
        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="border-b border-garis px-4 py-3">
            <p className="truncate font-extrabold">{user.nama}</p>
            <p className="truncate text-xs text-tinta-700">{user.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-mint-100 px-2 py-0.5 text-[11px] font-extrabold capitalize text-tinta-900">
              {user.peran}
            </span>
          </div>
          <button
            onClick={() => {
              keluar()
              setBuka(false)
              addToast('Kamu sudah keluar.', 'info')
              navigate('/')
            }}
            className="flex w-full items-center gap-2 px-4 py-3 text-sm font-bold text-merah-600 hover:bg-merah-100"
          >
            <Ikon nama="keluar" className="h-4 w-4" /> Keluar
          </button>
        </div>
      )}
    </div>
  )
}

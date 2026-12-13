import { useCallback, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import MenuBawah from './components/MenuBawah'
import JudulHalaman from './components/JudulHalaman'
import { ToastProvider } from './components/Toast'
import { AuthProvider, useAuth } from './components/AuthProvider'
import Dashboard from './pages/Dashboard'
import Hitung from './pages/Hitung'
import Takaran from './pages/Takaran'
import Riwayat from './pages/Riwayat'
import Insight from './pages/Insight'
import Masuk from './pages/Masuk'
import Ulasan from './pages/Ulasan'
import ModalMasuk from './components/ModalMasuk'
import Footer from './components/Footer'
import Chatbot from './components/Chatbot'

const menu = [
  {
    path: '/',
    label: 'Beranda',
    ikon: 'dashboard',
    judul: null, // Beranda memakai hero besar sendiri (lihat Dashboard.jsx)
    publik: true, // bisa dibuka tanpa login
    element: <Dashboard />,
  },
  {
    path: '/hitung',
    label: 'Hitung Jus',
    labelPendek: 'Hitung',
    ikon: 'satu',
    judul: 'Hitung Jus',
    keterangan: 'Pilih buah satuan atau buah kombinasi, lalu lihat berapa cup jus yang jadi.',
    publik: true, // kalkulator bebas dipakai karyawan tanpa login
    element: <Hitung />,
  },
  {
    path: '/takaran',
    label: 'Takaran',
    ikon: 'takaran',
    judul: 'Takaran Buah',
    keterangan: 'Atur gram daging buah untuk setiap cup.',
    element: <Takaran />,
  },
  {
    path: '/riwayat',
    label: 'Riwayat',
    ikon: 'riwayat',
    judul: 'Riwayat Hitung',
    keterangan: 'Semua perhitungan yang pernah dilakukan.',
    element: <Riwayat />,
  },
  {
    path: '/insight',
    label: 'Insight',
    ikon: 'insight',
    judul: 'Insight Buah',
    keterangan: 'Buah paling sering dihitung dan paling hemat untuk jus.',
    element: <Insight />,
  },
]

// Halaman publik yang tidak tampil di menu atas (dibuka dari tombol "Selengkapnya" di Beranda / footer)
const halamanLain = [
  {
    path: '/ulasan',
    judul: 'Ulasan Pelanggan',
    keterangan: 'Semua ulasan jus Sejuzz. Setiap ulasan dianalisis AI: positif atau negatif.',
    publik: true,
    element: <Ulasan />,
  },
]

/** Halaman yang wajib login: kalau belum masuk, kembali ke Beranda + buka popup Masuk, lalu ke sini setelah login. */
function WajibLogin({ children }) {
  const location = useLocation()
  const { user } = useAuth()
  if (!user) return <Navigate to="/" replace state={{ masuk: true, dari: location.pathname + location.search }} />
  return children
}

/** Beranda & Hitung Jus bisa dibuka siapa saja. Takaran, Riwayat, Insight wajib login (owner). */
function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  // Popup Masuk dibuka lewat state navigasi: <Link to="/" state={{ masuk: true, dari: '/kombinasi' }}>
  const bukaMasuk = !user && location.state?.masuk
  const tutupMasuk = useCallback(
    () => navigate(location.pathname, { replace: true, state: null }),
    [navigate, location.pathname],
  )
  const setelahMasuk = useCallback(
    () => navigate(location.state?.dari || location.pathname, { replace: true, state: null }),
    [navigate, location.state, location.pathname],
  )

  const halaman = [...menu, ...halamanLain].find((m) => m.path === location.pathname)
  const judul = typeof halaman?.judul === 'function' ? halaman.judul(user) : halaman?.judul

  return (
    <div className="min-h-dvh overflow-x-clip">
      <Navbar menu={menu} />
      <main className="mx-auto max-w-6xl px-4 pb-4 pt-4 sm:px-8 lg:pt-8">
        {judul && (user || halaman.publik) && <JudulHalaman judul={judul} keterangan={halaman.keterangan} />}
        <Routes>
          {menu.map((m) => (
            <Route key={m.path} path={m.path} element={m.publik ? m.element : <WajibLogin>{m.element}</WajibLogin>} />
          ))}
          {halamanLain.map((h) => (
            <Route key={h.path} path={h.path} element={h.element} />
          ))}
          {/* alamat lama tetap jalan */}
          <Route path="/satu-buah" element={<Navigate to="/hitung" replace />} />
          <Route path="/kombinasi" element={<Navigate to="/hitung?jenis=kombinasi" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <MenuBawah menu={menu} />
      <Chatbot />
      {bukaMasuk && <ModalMasuk onTutup={tutupMasuk} onBerhasil={setelahMasuk} />}
    </div>
  )
}

function App() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <AuthProvider>
      <ToastProvider>
        <Routes>
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/*" element={<Layout />} />
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App

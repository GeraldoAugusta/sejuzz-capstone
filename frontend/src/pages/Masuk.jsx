import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../components/AuthProvider'

/**
 * Alamat /masuk tetap ada (misal dibuka langsung dari URL),
 * tapi tampilannya sekarang berupa popup di atas Beranda (lihat components/ModalMasuk.jsx).
 */
export default function Masuk() {
  const location = useLocation()
  const { user } = useAuth()
  const dari = location.state?.dari || '/'

  if (user) return <Navigate to={dari} replace />
  return <Navigate to="/" replace state={{ masuk: true, dari }} />
}

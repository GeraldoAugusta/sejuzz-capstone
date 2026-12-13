import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from 'react'
import { applyAuthHeader, getStoredAuth, setStoredAuth } from '../utils/auth'
import { http } from '../utils/api'

const AuthContext = createContext(null)

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}

/** Menyimpan status login untuk seluruh aplikasi: { user, token, masuk(), keluar() } */
export function AuthProvider({ children }) {
  // Token dipasang ke Axios LANGSUNG (bukan menunggu useEffect), supaya request pertama
  // dari halaman yang baru dibuka sudah membawa header Authorization.
  const [auth, setAuth] = useState(() => {
    const awal = getStoredAuth()
    applyAuthHeader(awal?.token)
    return awal
  })

  useEffect(() => {
    applyAuthHeader(auth?.token)
  }, [auth?.token])

  // Token kedaluwarsa / tidak valid: backend membalas 401 → keluar otomatis.
  // Halaman yang wajib login lalu membuka popup Masuk lagi.
  // useLayoutEffect: terpasang SEBELUM halaman mulai mengambil data.
  useLayoutEffect(() => {
    const id = http.interceptors.response.use(
      (res) => res,
      (err) => {
        const url = err.config?.url ?? ''
        if (err.response?.status === 401 && !url.endsWith('/login') && getStoredAuth()) {
          applyAuthHeader(null)
          setAuth(null)
          setStoredAuth(null)
          err.response.data = { ...(err.response.data ?? {}), error: 'Sesi login berakhir. Silakan masuk lagi.' }
        }
        return Promise.reject(err)
      },
    )
    return () => http.interceptors.response.eject(id)
  }, [])

  const masuk = useCallback((sesi, ingat = true) => {
    applyAuthHeader(sesi?.token)
    setAuth(sesi)
    setStoredAuth(sesi, ingat)
  }, [])

  const keluar = useCallback(() => {
    applyAuthHeader(null)
    setAuth(null)
    setStoredAuth(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user: auth?.user ?? null, token: auth?.token ?? null, masuk, keluar }}>
      {children}
    </AuthContext.Provider>
  )
}

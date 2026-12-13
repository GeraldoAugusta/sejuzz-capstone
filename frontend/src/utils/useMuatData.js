import { useCallback, useEffect, useState } from 'react'
import { pesanError } from './api'

/** Muat data saat halaman dibuka, lengkap dengan status loading & error. */
export function useMuatData(fetcher) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [percobaan, setPercobaan] = useState(0) // naik setiap "Coba lagi" ditekan

  useEffect(() => {
    let aktif = true // cegah update state kalau halaman sudah ditinggalkan
    fetcher()
      .then((hasil) => aktif && setData(hasil))
      .catch((err) => aktif && setError(pesanError(err)))
      .finally(() => aktif && setLoading(false))
    return () => {
      aktif = false
    }
  }, [fetcher, percobaan])

  const muatUlang = useCallback(() => {
    setLoading(true)
    setError('')
    setPercobaan((n) => n + 1)
  }, [])

  return { data, setData, loading, error, muatUlang }
}

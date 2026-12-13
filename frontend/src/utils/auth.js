import { http } from './api'

const STORAGE_KEY = 'sejuzz-auth'

/** Ambil data login yang tersimpan di browser ({ token, user }) atau null. */
export function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

/**
 * Simpan / hapus data login di browser.
 * ingat = true  → localStorage (tetap login walau browser ditutup)
 * ingat = false → sessionStorage (keluar otomatis saat tab/browser ditutup)
 */
export function setStoredAuth(auth, ingat = true) {
  try {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    if (auth) (ingat ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(auth))
  } catch {
    // browser menolak penyimpanan → login hanya bertahan sampai halaman ditutup
  }
}

/** Pasang / lepas token di setiap request Axios. */
export function applyAuthHeader(token) {
  if (token) http.defaults.headers.common.Authorization = `Bearer ${token}`
  else delete http.defaults.headers.common.Authorization
}

// Dasbor Streamlit buatan tim Data Science. Ganti alamatnya di sini kalau berubah.
const URL_DASBOR = 'https://sejuzz-dashboard.streamlit.app/'

/**
 * Dasbor tim Data Science ditanam di Beranda (iframe).
 * "?embed=true" membuat Streamlit tampil tanpa menu & header sendiri sehingga rapi di dalam web.
 * Streamlit gratis "tidur" kalau lama tidak dibuka; saat itu muncul tombol untuk membangunkannya.
 */
export default function DasborDS() {
  return (
    <section id="dasbor" className="scroll-mt-28 pt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block rounded-full border border-mint-300/40 bg-white/10 px-4 py-1.5 text-sm font-bold text-mint-300 backdrop-blur">
            Dasbor Data
          </span>
          <h2 className="mt-3 text-4xl text-white sm:text-5xl">Dasbor Sejuzz</h2>
          <p className="mt-1 text-mint-300/90">Analisis data buah dan produksi dari tim Data Science.</p>
        </div>
        <a
          href={URL_DASBOR}
          target="_blank"
          rel="noreferrer"
          className="btn border-2 border-white/80 px-5 py-3 text-sm text-white hover:bg-white/10"
        >
          Buka di tab baru ↗
        </a>
      </div>

      <div className="kartu overflow-hidden !p-0">
        {/* loading="lazy": dasbor baru dimuat saat pengguna menggulir ke sini, Beranda tetap cepat */}
        <iframe
          src={`${URL_DASBOR}?embed=true`}
          title="Dasbor data Sejuzz (Streamlit)"
          loading="lazy"
          className="block h-[80vh] min-h-[560px] w-full border-0 bg-white"
          allow="fullscreen"
        />
      </div>
      <p className="mt-2 text-xs text-mint-300/80">
        Pemuatan pertama bisa butuh beberapa detik. Kalau dasbor kosong atau minta dibangunkan (“wake up”), klik tombolnya
        atau pakai “Buka di tab baru”.
      </p>
    </section>
  )
}

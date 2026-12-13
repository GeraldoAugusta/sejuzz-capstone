/** Judul + keterangan di atas setiap halaman */
export default function JudulHalaman({ judul, keterangan }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl text-white sm:text-4xl">{judul}</h1>
      {keterangan && <p className="mt-1 text-mint-300/90">{keterangan}</p>}
    </div>
  )
}
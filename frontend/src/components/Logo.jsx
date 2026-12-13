// Logo resmi Sejuzz ada di public/logo-sejuzz.png — ganti file itu saja kalau logonya diperbarui.
export default function Logo({ size = 'h-12 w-12', showText = true }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src="/logo-sejuzz.png" alt="Logo Sejuzz" className={`${size} shrink-0 rounded-full`} />
      {showText && (
        <span className="font-display font-semibold text-2xl leading-none">
          <span className="text-kayu-terang">Se</span>
          <span className="text-oranye-500">juzz</span>
        </span>
      )}
    </div>
  )
}

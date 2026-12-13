const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const nf1 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

/** 1450 → "1.450 g", 2500 → "2,5 kg" */
export function gram(g) {
  if (g >= 1000) return `${nf1.format(g / 1000)} kg`
  return `${nf.format(Math.round(g))} g`
}

// angka: sampai 2 desimal (1,5 kg tetap 1,5 — bukan dibulatkan jadi 2)
export const angka = (n) => nf1.format(n)
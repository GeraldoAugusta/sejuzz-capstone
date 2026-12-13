import defaultTheme from 'tailwindcss/defaultTheme'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // isi: Plus Jakarta Sans (modern, mudah dibaca, karya desainer Indonesia)
        sans: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
        // judul: Fredoka (bulat & ramah, senada dengan logo Sejuzz)
        display: ['Fredoka', '"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
      },
      boxShadow: {
        lembut: '0 1px 2px rgba(43,26,16,0.06), 0 12px 30px -14px rgba(43,26,16,0.35)',
      },
      keyframes: {
        'slide-in': {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        muncul: {
          from: { transform: 'translateY(16px) scale(0.98)', opacity: '0' },
          to: { transform: 'translateY(0) scale(1)', opacity: '1' },
        },
        geser: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'slide-in': 'slide-in 0.25s ease-out',
        muncul: 'muncul 0.25s ease-out',
        geser: 'geser 45s linear infinite',
      },
      // Tema "kayu": latar kayu terang (maple) + aksen kayu gelap (walnut).
      // Nama warna sengaja tidak diganti supaya komponen lain tidak perlu diubah.
      colors: {
        mint: { 50: '#f8eedd', 100: '#f1dfc1', 200: '#debd89', 300: '#f0dbb5' }, // 100 = kayu muda (isi kartu), 200 = kayu terang asli (menu atas)
        brand: { 100: '#f2e2c9', 500: '#623923', 600: '#4a2817' }, // kayu gelap walnut — tombol & menu aktif
        oranye: { 500: '#c98a3a' }, // karamel — batang isi buah & aksen kecil
        tinta: { 700: '#5c4231', 900: '#2b1a10' }, // teks coklat tua
        merah: { 100: '#fbe5df', 600: '#b83227' }, // error & buah yang habis duluan
        krem: '#f8eedf', // latar baris/isi kartu
        garis: '#ead6b8', // garis & border
        kayu: { terang: '#debd89', gelap: '#623923', tua: '#3b2214' }, // latar halaman & menu atas
      },
    },
  },
  plugins: [],
}
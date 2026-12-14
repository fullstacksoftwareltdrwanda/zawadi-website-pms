import localFont from 'next/font/local'

export const inter = localFont({
  src: [
    {
      path: '../../brand/fonts/inter-latin-ext.woff2',
      weight: '400 700',
      style: 'normal',
    },
    {
      path: '../../brand/fonts/inter-latin.woff2',
      weight: '400 700',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-inter',
})

export const plusJakartaSans = localFont({
  src: [
    {
      path: '../../brand/fonts/plus-jakarta-sans-latin-ext.woff2',
      weight: '500 700',
      style: 'normal',
    },
    {
      path: '../../brand/fonts/plus-jakarta-sans-latin.woff2',
      weight: '500 700',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-jakarta',
})

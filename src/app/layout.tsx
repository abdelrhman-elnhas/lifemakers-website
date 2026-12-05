import './globals.css'
import { Tajawal } from 'next/font/google'
import { Providers } from './providers'
import { cn } from "@/lib/utils";
import { Metadata } from 'next';
import type { Viewport } from 'next'

const tajawal = Tajawal({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '700', '800', '900'],
  variable: '--font-tajawal',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "جمعية صناع الحياة الخيرية",
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#11395f',

};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={cn("h-full antialiased", tajawal.variable)}
    >
      <meta name="google-site-verification" content="7Ry-K0VbOxxn8Td6xa4yn70-xMXKwcw-xXHEbHmfuws" />
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
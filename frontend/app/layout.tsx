import type { Metadata } from 'next'
import { Noto_Sans_KR } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { Toaster } from 'sonner'
import { AdminProvider } from '@/lib/admin-context'
import { AppSidebar } from '@/components/app-sidebar'
import './globals.css'

const notoSansKr = Noto_Sans_KR({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-kr',
})

export const metadata: Metadata = {
  title: '히아 포트폴리오',
  description: 'Artist portfolio with illustrations, coloring samples, and commission info',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body className={`${notoSansKr.variable} font-sans antialiased`}>
        <AdminProvider>
          <AppSidebar />
          <main className="ml-64 min-h-screen bg-background">
            {children}
          </main>
          <Toaster position="top-center" />
        </AdminProvider>
        <Analytics />
      </body>
    </html>
  )
}

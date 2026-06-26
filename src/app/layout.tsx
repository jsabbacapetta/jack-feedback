import type { Metadata, Viewport } from 'next'
import { Inter, IBM_Plex_Mono, EB_Garamond } from 'next/font/google'
import './globals.css'
import ServiceWorkerRegistrar from '@/components/ServiceWorkerRegistrar'

// Corpo: monospazato (iA Writer Mono non è su Google Fonts → IBM Plex Mono)
const plexMono = IBM_Plex_Mono({
  variable: '--font-body',
  weight: ['300', '400', '500'],
  subsets: ['latin'],
})

// Titoli: sans-serif scarno
const inter = Inter({
  variable: '--font-display',
  weight: ['300', '400', '500'],
  subsets: ['latin'],
})

// Accento: serif classico, raro
const garamond = EB_Garamond({
  variable: '--font-accent',
  weight: ['400', '500'],
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Feedback Collector',
  description: 'Lascia il tuo feedback sul percorso',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Feedback',
  },
}

export const viewport: Viewport = {
  themeColor: '#F5F2EC',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="it"
      className={`${plexMono.variable} ${inter.variable} ${garamond.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <ServiceWorkerRegistrar />
      </body>
    </html>
  )
}

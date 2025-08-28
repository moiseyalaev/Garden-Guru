import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Providers from '@/components/providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Garden Guru - Smart Garden Planning',
  description: 'Plan your garden, track your plants, and never miss a harvest!',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen bg-gradient-to-br from-garden-50 to-garden-100">
            <header className="bg-white shadow-sm border-b border-garden-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-4">
                  <h1 className="text-2xl font-bold text-garden-800">🌱 Garden Guru</h1>
                  <nav className="flex space-x-6">
                    <a href="/" className="text-garden-700 hover:text-garden-900 font-medium">Gardens</a>
                    <a href="/plants" className="text-garden-700 hover:text-garden-900 font-medium">Plants</a>
                    <a href="/timeline" className="text-garden-700 hover:text-garden-900 font-medium">Timeline</a>
                  </nav>
                </div>
              </div>
            </header>
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  )
}

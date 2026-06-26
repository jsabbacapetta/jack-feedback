'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export default function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth', { method: 'DELETE' })
    router.push('/login')
  }

  return (
    <header className="border-b bg-background">
      <div className="container mx-auto px-4 max-w-5xl flex items-center gap-6 h-14">
        <Link href="/dashboard" className="font-semibold text-sm">
          Feedback Collector
        </Link>
        <Separator orientation="vertical" className="h-5" />
        <nav className="flex gap-4 flex-1">
          <Link
            href="/dashboard"
            className={`text-sm transition-colors ${pathname === '/dashboard' ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Dashboard
          </Link>
          <Link
            href="/projects/new"
            className={`text-sm transition-colors ${pathname === '/projects/new' ? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}
          >
            Nuovo progetto
          </Link>
        </nav>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          Esci
        </Button>
      </div>
    </header>
  )
}

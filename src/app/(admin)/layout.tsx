import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth/session'
import AdminNav from '@/components/admin/AdminNav'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  try {
    await requireAdmin()
  } catch {
    redirect('/login')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AdminNav />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">{children}</main>
    </div>
  )
}

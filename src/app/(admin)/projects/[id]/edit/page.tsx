import { notFound } from 'next/navigation'
import { getProjectById } from '@/lib/db/queries/projects'
import ProjectForm from '@/components/admin/ProjectForm'
import type { Project } from '@/types'

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const project = getProjectById(id)
  if (!project) notFound()

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold">Modifica progetto</h1>
      <ProjectForm project={project as Project} />
    </div>
  )
}

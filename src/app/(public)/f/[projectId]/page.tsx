import { notFound } from 'next/navigation'
import { getProjectById } from '@/lib/db/queries/projects'
import FormOrchestrator from '@/components/form/FormOrchestrator'
import type { Project } from '@/types'

export default async function FeedbackFormPage({
  params,
}: {
  params: Promise<{ projectId: string }>
}) {
  const { projectId } = await params
  const project = getProjectById(projectId)
  if (!project) notFound()

  return <FormOrchestrator project={project as Project} />
}
